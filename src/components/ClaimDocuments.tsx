import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, CheckCircle, FileText, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';

interface ClaimDocumentsProps {
  claimId: string;
  isAdmin?: boolean;
}

interface Document {
  id: string;
  document_type: string;
  file_name: string;
  file_path: string;
  created_at: string;
}

const documentTypes = [
  { key: 'claim_form', label: 'Claim Form' },
  { key: 'aadhaar_front', label: 'Aadhaar Card (Front)' },
  { key: 'aadhaar_back', label: 'Aadhaar Card (Back)' },
  { key: 'land_ownership', label: 'Land Ownership Proof' },
  { key: 'bank_details', label: 'Bank Details' },
  { key: 'sowing_certificate', label: 'Sowing Declaration Certificate' },
];

export const ClaimDocuments: React.FC<ClaimDocumentsProps> = ({ claimId, isAdmin = false }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [uploading, setUploading] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [claimStatus, setClaimStatus] = useState<string | null>(null);

  useEffect(() => {
    fetchDocuments();
    fetchClaimStatus();
  }, [claimId]);

  const fetchClaimStatus = async () => {
    try {
      const { data, error } = await supabase
        .from('claims')
        .select('status')
        .eq('id', claimId)
        .single();

      if (error) throw error;
      setClaimStatus((data as any)?.status || null);
    } catch (error) {
      console.error('Error fetching claim status:', error);
    }
  };

  const fetchDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from('claim_documents')
        .select('*')
        .eq('claim_id', claimId);

      if (error) throw error;
      setDocuments((data || []) as Document[]);
    } catch (error) {
      console.error('Error fetching documents:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (docType: string, file: File) => {
    if (!user) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: t('InvalidFileType'),
        description: t('InvalidFileType') + ': JPG, PNG, or WEBP only.',
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: t('FileTooLarge'),
        description: t('FileTooLarge') + ': < 5MB',
        variant: "destructive",
      });
      return;
    }

    setUploading(docType);

    try {
      // Upload to storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${claimId}/${docType}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('claim-documents')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Save document record
      const { error: dbError } = await supabase
        .from('claim_documents')
        .upsert({
          claim_id: claimId,
          user_id: user.id,
          document_type: docType,
          file_path: fileName,
          file_name: file.name,
        });

      if (dbError) throw dbError;

      // Refetch documents to get updated list
      await fetchDocuments();

      // Check if all documents are now uploaded
      const { data: allDocs } = await supabase
        .from('claim_documents')
        .select('document_type')
        .eq('claim_id', claimId);

      const uploadedTypes = new Set(allDocs?.map(d => d.document_type) || []);
      const allUploaded = documentTypes.every(dt => uploadedTypes.has(dt.key));

      // Create notification for farmer
      await supabase.from('notifications').insert({
        user_id: user.id,
        title: '📄 Document Uploaded',
        message: `${documentTypes.find(d => d.key === docType)?.label} has been uploaded successfully.`,
        type: 'success',
        claim_id: claimId
      });

      // Get farmer email for sending email notification
      const { data: farmerProfile } = await supabase
        .from('user_profiles')
        .select('email, first_name')
        .eq('user_id', user.id)
        .single();

      if (farmerProfile?.email) {
        await supabase.functions.invoke('send-claim-notification', {
          body: {
            email: farmerProfile.email,
            name: farmerProfile.first_name || 'Farmer',
            claimId: claimId,
            status: 'document_uploaded',
            cropType: documentTypes.find(d => d.key === docType)?.label || 'Document',
            estimatedLoss: 0
          }
        });
      }

      // If all documents uploaded, notify admin and update claim status
      if (allUploaded) {
        // Get all admin users with their profiles
        const { data: adminRoles } = await supabase
          .from('user_roles')
          .select('user_id')
          .eq('role', 'admin');

        // Notify all admins
        if (adminRoles && adminRoles.length > 0) {
          const adminNotifications = adminRoles.map(admin => ({
            user_id: admin.user_id,
            title: '📋 All Documents Uploaded',
            message: `All documents have been uploaded for claim. Ready for review and survey.`,
            type: 'info',
            claim_id: claimId
          }));
          
          await supabase.from('notifications').insert(adminNotifications);

          // Send emails to all admins
          const { data: adminProfiles } = await supabase
            .from('user_profiles')
            .select('email, first_name, user_id')
            .in('user_id', adminRoles.map(r => r.user_id));

          if (adminProfiles) {
            for (const admin of adminProfiles) {
              await supabase.functions.invoke('send-claim-notification', {
                body: {
                  email: admin.email,
                  name: admin.first_name || 'Admin',
                  claimId: claimId,
                  status: 'all_documents_uploaded',
                  cropType: 'All Documents',
                  estimatedLoss: 0
                }
              });
            }
          }
        }

        // Update claim status to under_review
        await supabase
          .from('claims')
          .update({ status: 'under_review' })
          .eq('id', claimId);

        // Send email to farmer about status change
        if (farmerProfile?.email) {
          await supabase.functions.invoke('send-claim-notification', {
            body: {
              email: farmerProfile.email,
              name: farmerProfile.first_name || 'Farmer',
              claimId: claimId,
              status: 'under_review',
              cropType: 'Claim',
              estimatedLoss: 0
            }
          });
        }

          toast({
            title: t('AllDocumentsUploaded'),
            description: "Your claim is now under review. Admin will schedule a survey soon.",
          });
      } else {
          toast({
            title: t('UploadSuccessful'),
            description: "Your document has been uploaded.",
          });
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload document.",
        variant: "destructive",
      });
    } finally {
      setUploading(null);
    }
  };

  const viewDocument = async (filePath: string) => {
    try {
      const { data, error } = await supabase.storage
        .from('claim-documents')
        .download(filePath);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      window.open(url, '_blank');
    } catch (error: any) {
      console.error('View error:', error);
      toast({
        title: "Error",
        description: "Failed to view document.",
        variant: "destructive",
      });
    }
  };

  const isDocumentUploaded = (docType: string) => {
    return documents.some(doc => doc.document_type === docType);
  };

  const allDocumentsUploaded = documentTypes.every(dt => isDocumentUploaded(dt.key));
  const { t } = useTranslation();

  if (isLoading) {
    return <div className="text-center py-4">Loading documents...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('requiredDocuments')}</CardTitle>
        <CardDescription>
          {isAdmin 
            ? "View all uploaded documents for this claim"
            : "Upload all required documents in JPG format (max 5MB each)"
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!isAdmin && !allDocumentsUploaded && (
          <Alert className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Please upload all required documents to proceed with your claim.
            </AlertDescription>
          </Alert>
        )}

        {allDocumentsUploaded && !isAdmin && (
          <Alert className="mb-4">
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              {t('allUploaded')}
            </AlertDescription>
          </Alert>
        )}

        {/* When admin requested documents, show a button to mark them submitted */}
        {allDocumentsUploaded && !isAdmin && claimStatus === 'documents_required' && (
          <div className="mb-4 flex justify-end">
            <Button
              onClick={async () => {
                try {
                  setUploading('docs-submitted');
                  // Update claim status to under_review so admin can take action
                  const { error: updateError } = await supabase
                    .from('claims')
                    .update({ status: 'under_review' })
                    .eq('id', claimId);

                  if (updateError) throw updateError;

                  // Notify admins
                  const { data: adminRoles } = await supabase
                    .from('user_roles')
                    .select('user_id')
                    .eq('role', 'admin');

                  if (adminRoles && adminRoles.length > 0) {
                    const adminNotifications = adminRoles.map((admin: any) => ({
                      user_id: admin.user_id,
                      title: '📄 Documents Submitted',
                      message: `Farmer has submitted documents for claim ${claimId}. Please review and take action.`,
                      type: 'info',
                      claim_id: claimId
                    }));

                    await supabase.from('notifications').insert(adminNotifications);
                  }

                  // Refresh claim status
                  setClaimStatus('under_review');

                  toast({
                    title: t('docsSubmitted'),
                    description: 'You marked documents as submitted. Admin will review shortly.'
                  });
                } catch (err: any) {
                  console.error('Docs submit error:', err);
                  toast({
                    title: t('uploadFailed'),
                    description: err?.message || 'Failed to mark documents submitted',
                    variant: 'destructive'
                  });
                } finally {
                  setUploading(null);
                }
              }}
            >
              {uploading === 'docs-submitted' ? t('uploading') : t('markDocsSubmitted')}
            </Button>
          </div>
        )}

        <div className="space-y-4">
          {documentTypes.map((docType) => {
            const uploaded = isDocumentUploaded(docType.key);
            const doc = documents.find(d => d.document_type === docType.key);

            return (
              <div key={docType.key} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    {uploaded ? (
                      <CheckCircle className="h-5 w-5 text-success" />
                    ) : (
                      <FileText className="h-5 w-5 text-muted-foreground" />
                    )}
                    <div>
                      <Label className="text-base">{docType.label}</Label>
                      {uploaded && doc && (
                        <p className="text-xs text-muted-foreground">{doc.file_name}</p>
                      )}
                    </div>
                  </div>
                  
                  {uploaded ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => doc && viewDocument(doc.file_path)}
                    >
                      View
                    </Button>
                  ) : !isAdmin && (
                    <div>
                      <Input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload(docType.key, file);
                        }}
                        disabled={uploading === docType.key}
                        className="hidden"
                        id={`file-${docType.key}`}
                      />
                      <Label htmlFor={`file-${docType.key}`}>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={uploading === docType.key}
                          onClick={() => document.getElementById(`file-${docType.key}`)?.click()}
                        >
                          {uploading === docType.key ? (
                            <>Uploading...</>
                          ) : (
                            <>
                              <Upload className="h-4 w-4 mr-1" />
                              Upload
                            </>
                          )}
                        </Button>
                      </Label>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
