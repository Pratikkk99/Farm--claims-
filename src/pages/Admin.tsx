import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileText, CheckCircle, XCircle, Clock, DollarSign, Calendar, MapPin, Eye } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';
import { ClaimTimeline } from '@/components/ClaimTimeline';
import { ClaimDocuments } from '@/components/ClaimDocuments';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter, ZAxis } from 'recharts';

interface Claim {
  id: string;
  user_id: string;
  crop_type: string;
  affected_area: number;
  estimated_loss: number;
  incident_date: string;
  incident_location: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected' | 'under_review' | 'documents_required';
  created_at: string;
}

const Admin: React.FC = () => {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const { toast } = useToast();
  const { t } = useTranslation();

  useEffect(() => {
    fetchClaims();
  }, []); // Assuming 'user' is not defined in this scope, keeping original dependency. If 'user' is meant to be a prop or state, it should be added.

  useEffect(() => {
    if (selectedClaim) {
      setAdminNotes('');
    }
  }, [selectedClaim]);

  const fetchClaims = async () => {
    try {
      const { data, error } = await supabase
        .from('claims')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setClaims((data || []) as Claim[]);
    } catch (error) {
      console.error('Error fetching claims:', error);
      toast({
        title: "Error",
        description: "Failed to load claims. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateClaimStatus = async (claimId: string, status: 'approved' | 'rejected' | 'under_review' | 'documents_required') => {
    setIsUpdating(true);
    try {
      const claim = claims.find(c => c.id === claimId);

      const { data: updatedClaim, error } = await supabase
        .from('claims')
        .update({ status })
        .eq('id', claimId)
        .select()
        .single();

      if (error) throw error;

      // Create in-app notification and send email
      if (updatedClaim) {
        const statusTitles: Record<string, string> = {
          pending: 'Claim Received',
          approved: '✅ Claim Approved!',
          rejected: '❌ Claim Rejected',
          under_review: '🔍 Claim Under Review',
          documents_required: '📄 Documents Required'
        };

        const statusMessages: Record<string, string> = {
          pending: 'Your claim has been received and is pending review.',
          approved: 'Great news! Your claim has been approved. Settlement will be processed within 5-7 business days.',
          rejected: 'Unfortunately, your claim has been rejected. Please contact support for more details.',
          under_review: 'Your claim is currently under review. Our team is carefully evaluating your submission.',
          documents_required: 'Additional documents are required. Please upload the necessary documents.'
        };

        // Create in-app notification
        await supabase.from('notifications').insert({
          user_id: updatedClaim.user_id,
          title: statusTitles[status] || 'Claim Status Updated',
          message: statusMessages[status] || 'Your claim status has been updated.',
          type: status === 'approved' ? 'success' : status === 'rejected' ? 'error' : 'info',
          claim_id: claimId
        });

        // Add to claim history
        await supabase.from('claim_status_history').insert({
          claim_id: claimId,
          status: status,
          notes: adminNotes || statusMessages[status]
        });

        // Get farmer's email and send email notification
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('email, first_name')
          .eq('user_id', updatedClaim.user_id)
          .single();

        if (profile?.email) {
          await supabase.functions.invoke('send-claim-notification', {
            body: {
              email: profile.email,
              name: profile.first_name || 'Farmer',
              claimId: claimId,
              status: status,
              cropType: claim?.crop_type || 'Crop',
              estimatedLoss: claim?.estimated_loss || 0
            }
          });
        }
      }

      setClaims(claims.map(claim =>
        claim.id === claimId ? { ...claim, status } : claim
      ));

      toast({
        title: "Success",
        description: `Claim ${status.replace('_', ' ')} - Farmer notified instantly!`,
      });
    } catch (error) {
      console.error('Update error:', error);
      toast({
        title: "Error",
        description: "Failed to update claim status.",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'default';
      case 'pending':
        return 'secondary';
      case 'rejected':
        return 'destructive';
      case 'under_review':
      case 'documents_required':
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getClaimStats = () => {
    const totalClaims = claims.length;
    const pendingClaims = claims.filter(claim => claim.status === 'pending').length;
    const approvedClaims = claims.filter(claim => claim.status === 'approved').length;
    const rejectedClaims = claims.filter(claim => claim.status === 'rejected').length;
    const totalValue = claims.reduce((sum, claim) => sum + claim.estimated_loss, 0);

    return { totalClaims, pendingClaims, approvedClaims, rejectedClaims, totalValue };
  };

  const { totalClaims, pendingClaims, approvedClaims, rejectedClaims, totalValue } = getClaimStats();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">{t('AdminDashboard')}</h1>
          <p className="text-muted-foreground">
            {t('ManageClaims')}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-10">
          <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('TotalClaims')}</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalClaims}</div>
            </CardContent>
          </Card>

          <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('PendingReview')}</CardTitle>
              <Clock className="h-4 w-4 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-warning">{pendingClaims}</div>
            </CardContent>
          </Card>

          <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('Approved')}</CardTitle>
              <CheckCircle className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-success">{approvedClaims}</div>
            </CardContent>
          </Card>

          <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('Rejected')}</CardTitle>
              <XCircle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{rejectedClaims}</div>
            </CardContent>
          </Card>

          <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('TotalValue')}</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{totalValue.toLocaleString()}</div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
          <Card>
            <CardHeader>
              <CardTitle>Claims Severity Heatmap</CardTitle>
              <CardDescription>
                Distribution of claims by Area vs Estimated Loss
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart
                    margin={{
                      top: 20,
                      right: 20,
                      bottom: 20,
                      left: 20,
                    }}
                  >
                    <CartesianGrid />
                    <XAxis type="number" dataKey="affected_area" name="Area" unit=" acres" />
                    <YAxis type="number" dataKey="estimated_loss" name="Loss" unit="₹" />
                    <ZAxis type="number" dataKey="estimated_loss" range={[60, 400]} name="Severity" />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Legend />
                    <Scatter name="Claims" data={claims} fill="#8884d8" shape="circle" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Claims Status Overview</CardTitle>
              <CardDescription>
                Current status of all submitted claims
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      { name: 'Pending', value: pendingClaims, fill: '#f59e0b' },
                      { name: 'Approved', value: approvedClaims, fill: '#10b981' },
                      { name: 'Rejected', value: rejectedClaims, fill: '#ef4444' },
                    ]}
                    margin={{
                      top: 5,
                      right: 30,
                      left: 20,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" name="Claims" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Claims List */}
        <Card>
          <CardHeader>
            <CardTitle>{t('ClaimsManagement')}</CardTitle>
            <CardDescription>
              {t('ManageClaims')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {claims.length > 0 ? (
              <div className="space-y-4">
                {claims.map((claim) => (
                  <div key={claim.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <h3 className="font-medium">
                            {claim.crop_type}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            Submitted {formatDate(claim.created_at)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={getStatusColor(claim.status)}>
                          {claim.status.charAt(0).toUpperCase() + claim.status.slice(1)}
                        </Badge>

                        {/* Quick approve/reject only when admin has requested documents */}
                        {claim.status === 'documents_required' && (
                          <div className="flex items-center space-x-2">
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => updateClaimStatus(claim.id, 'rejected')}
                              disabled={isUpdating}
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              Reject
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => updateClaimStatus(claim.id, 'approved')}
                              disabled={isUpdating}
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Approve
                            </Button>
                          </div>
                        )}

                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedClaim(claim)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              Review
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>
                                {claim.crop_type} Claim
                              </DialogTitle>
                              <DialogDescription>
                                Review claim details and update status
                              </DialogDescription>
                            </DialogHeader>

                            <Tabs defaultValue="details" className="w-full">
                              <TabsList className="grid w-full grid-cols-3">
                                <TabsTrigger value="details">Claim Details</TabsTrigger>
                                <TabsTrigger value="documents">Documents</TabsTrigger>
                                <TabsTrigger value="timeline">Timeline</TabsTrigger>
                              </TabsList>

                              <TabsContent value="details" className="space-y-4 mt-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="space-y-1">
                                    <p className="text-sm font-medium">Estimated Loss</p>
                                    <p className="text-2xl font-bold text-primary">
                                      ₹{claim.estimated_loss.toLocaleString('en-IN')}
                                    </p>
                                  </div>
                                  <div className="space-y-1">
                                    <p className="text-sm font-medium">Area Affected</p>
                                    <p className="text-lg font-medium">{claim.affected_area} acres</p>
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                  <div className="flex items-center space-x-2">
                                    <Calendar className="h-4 w-4 text-muted-foreground" />
                                    <div>
                                      <p className="text-sm text-muted-foreground">Date of Loss</p>
                                      <p className="font-medium">{formatDate(claim.incident_date)}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <MapPin className="h-4 w-4 text-muted-foreground" />
                                    <div>
                                      <p className="text-sm text-muted-foreground">Location</p>
                                      <p className="font-medium">{claim.incident_location}</p>
                                    </div>
                                  </div>
                                </div>

                                <div>
                                  <p className="text-sm font-medium mb-2">Damage Description</p>
                                  <div className="p-3 bg-muted rounded-lg">
                                    <p className="text-sm">{claim.description}</p>
                                  </div>
                                </div>

                                <div className="mt-4">
                                  <p className="text-sm font-medium mb-2">Admin Notes (Optional)</p>
                                  <textarea
                                    className="w-full min-h-[80px] p-3 rounded-md border border-input bg-background text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="Add notes about your decision..."
                                    value={adminNotes}
                                    onChange={(e) => setAdminNotes(e.target.value)}
                                  />
                                </div>

                                {(claim.status === 'pending' || claim.status === 'under_review') && (
                                  <div className="flex flex-col gap-2 pt-4">
                                    {claim.status === 'pending' && (
                                      <div className="flex justify-end space-x-2">
                                        <Button
                                          variant="outline"
                                          onClick={() => updateClaimStatus(claim.id, 'under_review')}
                                          disabled={isUpdating}
                                        >
                                          🔍 Mark Under Review
                                        </Button>
                                      </div>
                                    )}

                                    <div className="flex justify-end space-x-2">
                                      <Button
                                        variant="outline"
                                        onClick={() => updateClaimStatus(claim.id, 'documents_required')}
                                        disabled={isUpdating}
                                      >
                                        📄 Request Documents
                                      </Button>
                                    </div>
                                    <div className="flex justify-end space-x-2">
                                      <Button
                                        variant="destructive"
                                        onClick={() => updateClaimStatus(claim.id, 'rejected')}
                                        disabled={isUpdating}
                                      >
                                        <XCircle className="h-4 w-4 mr-1" />
                                        Reject
                                      </Button>
                                      <Button
                                        onClick={() => updateClaimStatus(claim.id, 'approved')}
                                        disabled={isUpdating}
                                      >
                                        <CheckCircle className="h-4 w-4 mr-1" />
                                        {claim.status === 'under_review' ? 'Approve After Survey' : 'Approve'}
                                      </Button>
                                    </div>
                                  </div>
                                )}
                              </TabsContent>

                              <TabsContent value="documents" className="mt-4">
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between">
                                    <p className="text-sm text-muted-foreground">Uploaded documents for this claim</p>
                                    <div className="flex items-center space-x-2">
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={async () => {
                                          // Fetch documents, create signed urls and call analyze function
                                          try {
                                            const ANALYZE_URL = import.meta.env.VITE_ANALYZE_MEDIA_URL;
                                            if (!ANALYZE_URL) {
                                              toast({ title: 'Analysis not configured', description: 'VITE_ANALYZE_MEDIA_URL missing' });
                                              return;
                                            }

                                            const { data: docs } = await supabase.from('claim_documents').select('file_path').eq('claim_id', claim.id);
                                            const filePaths = (docs || []).map((d: any) => d.file_path).filter(Boolean);
                                            if (filePaths.length === 0) {
                                              toast({ title: 'No documents', description: 'No uploaded documents to analyze.' });
                                              return;
                                            }

                                            const signedUrls: string[] = [];
                                            for (const p of filePaths) {
                                              const { data: urlData, error: urlErr } = await supabase.storage.from('claim-documents').createSignedUrl(p, 60);
                                              if (urlErr) throw urlErr;
                                              signedUrls.push(urlData.signedUrl);
                                            }

                                            toast({ title: 'Analyzing documents', description: 'AI is analyzing uploaded documents...' });
                                            const resp = await fetch(ANALYZE_URL, {
                                              method: 'POST',
                                              headers: { 'Content-Type': 'application/json' },
                                              body: JSON.stringify({ documentUrls: signedUrls })
                                            });
                                            const json = await resp.json();
                                            if (!json.ok) throw new Error(json.error || 'Analysis failed');

                                            // compute average correctness
                                            const docResults = json.results.documents || [];
                                            const valid = docResults.filter((d: any) => typeof d.percent === 'number');
                                            const avg = valid.length > 0 ? Math.round(valid.reduce((s: number, r: any) => s + r.percent, 0) / valid.length) : 0;

                                            // Insert an admin notification with results
                                            await supabase.from('notifications').insert({
                                              user_id: claim.user_id,
                                              title: 'AI Document Verification',
                                              message: `Documents analyzed. Confidence: ${avg}%`,
                                              type: avg >= 90 ? 'success' : 'info',
                                              claim_id: claim.id
                                            });

                                            // Auto-approve if high confidence
                                            if (avg >= 90) {
                                              await updateClaimStatus(claim.id, 'approved');
                                              toast({ title: 'Auto-approved', description: `Claim auto-approved (confidence ${avg}%).` });
                                            } else {
                                              toast({ title: 'Analysis complete', description: `Document correctness: ${avg}%` });
                                            }
                                          } catch (err: any) {
                                            console.error('Doc analysis error', err);
                                            toast({ title: 'Error', description: err.message || 'Analysis failed', variant: 'destructive' });
                                          }
                                        }}
                                      >
                                        AI Analyze Documents
                                      </Button>
                                    </div>
                                  </div>

                                  <ClaimDocuments claimId={claim.id} isAdmin={true} />
                                </div>
                              </TabsContent>

                              <TabsContent value="timeline" className="mt-4">
                                <ClaimTimeline claimId={claim.id} />
                              </TabsContent>
                            </Tabs>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Estimated Loss</p>
                        <p className="font-medium">₹{claim.estimated_loss.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Area Affected</p>
                        <p className="font-medium">{claim.affected_area} acres</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Date of Loss</p>
                        <p className="font-medium">{formatDate(claim.incident_date)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Location</p>
                        <p className="font-medium">{claim.incident_location}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No claims to review</h3>
                <p className="text-muted-foreground">
                  Claims submitted by farmers will appear here for review
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Admin;
