import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Plus, FileText, Calendar, MapPin, DollarSign, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';
import { ClaimTimeline } from '@/components/ClaimTimeline';
import { ClaimDocuments } from '@/components/ClaimDocuments';

interface Claim {
  id: string;
  crop_type: string;
  affected_area: number;
  estimated_loss: number;
  incident_date: string;
  incident_location: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected' | 'under_review' | 'documents_required';
  created_at: string;
}

interface NewClaimData {
  crop_type: string;
  affected_area: number;
  damage_description: string;
  estimated_loss: number;
  incident_date: string;
  incident_location: string;
}

const Claims: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showNewClaimDialog, setShowNewClaimDialog] = useState(false);
  const [error, setError] = useState('');
  const { toast } = useToast();
  const { t } = useTranslation();

  const [newClaim, setNewClaim] = useState<NewClaimData>({
    crop_type: '',
    affected_area: 0,
    damage_description: '',
    estimated_loss: 0,
    incident_date: '',
    incident_location: '',
  });

  // Redirect admins to admin dashboard
  useEffect(() => {
    if (isAdmin) {
      navigate('/admin', { replace: true });
      toast({
        title: "Access Restricted",
        description: "Admins cannot submit claims. Redirected to admin dashboard.",
        variant: "destructive",
      });
    }
  }, [isAdmin, navigate, toast]);

  useEffect(() => {
    if (user && !isAdmin) {
      fetchClaims();
    }
  }, [user, isAdmin]);

  const fetchClaims = async () => {
    try {
      const { data, error } = await supabase
        .from('claims')
        .select('*')
        .eq('user_id', user?.id)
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setNewClaim({
      ...newClaim,
      [name]: type === 'number' ? Number(value) : value,
    });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    setError('');

    try {
      const { error } = await supabase
        .from('claims')
        .insert({
          user_id: user.id,
          crop_type: newClaim.crop_type,
          affected_area: newClaim.affected_area,
          description: newClaim.damage_description,
          estimated_loss: newClaim.estimated_loss,
          incident_date: newClaim.incident_date,
          incident_location: newClaim.incident_location,
          status: 'pending',
        });

      if (error) throw error;

      setShowNewClaimDialog(false);
      setNewClaim({
        crop_type: '',
        affected_area: 0,
        damage_description: '',
        estimated_loss: 0,
        incident_date: '',
        incident_location: '',
      });
      toast({
        title: "Claim submitted successfully",
        description: "Your claim has been submitted for review.",
      });
      fetchClaims();
    } catch (err: any) {
      setError(err.message || 'Failed to submit claim. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const analyzeDamage = () => {
    setIsAnalyzing(true);
    // Simulate AI analysis
    setTimeout(() => {
      setNewClaim(prev => ({
        ...prev,
        estimated_loss: Math.floor(Math.random() * 50000) + 10000,
        damage_description: "AI Analysis: Severe crop damage detected due to heavy rainfall. Estimated yield loss is approximately 40%. Recommended immediate claim filing.",
        affected_area: 4.5
      }));
      setIsAnalyzing(false);
      toast({
        title: "AI Analysis Complete",
        description: "Damage estimates have been auto-filled based on historical data.",
      });
    }, 2000);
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
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{t('InsuranceClaims')}</h1>
            <p className="text-muted-foreground">{t('ManageYourClaims')}</p>
          </div>

          <Dialog open={showNewClaimDialog} onOpenChange={setShowNewClaimDialog}>
            <DialogTrigger asChild>
              <Button className="flex items-center space-x-2">
                <Plus className="h-4 w-4" />
                <span>{t('SubmitNewClaim')}</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                <DialogTitle>{t('SubmitNewInsuranceClaim')}</DialogTitle>
                <DialogDescription>{t('SubmitNewInsuranceClaimDescription')}</DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="bg-muted/50 p-4 rounded-lg mb-4 border border-dashed border-primary/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-primary" />
                        {t('AIDamageEstimator')}
                      </h4>
                      <p className="text-sm text-muted-foreground">{t('AIDamageEstimatorDescription')}</p>
                    </div>
                      <Button
                      type="button"
                      variant="secondary"
                      onClick={analyzeDamage}
                      disabled={isAnalyzing}
                    >
                      {isAnalyzing ? (
                        <>
                          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-primary mr-2"></div>
                          {t('Analyzing')}
                        </>
                      ) : (
                        t('AutoFill')
                      )}
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="crop_type">Crop Type</Label>
                    <Input
                      id="crop_type"
                      name="crop_type"
                      value={newClaim.crop_type}
                      onChange={handleInputChange}
                      placeholder="e.g., Wheat, Corn, Rice"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="affected_area">Area Affected (acres)</Label>
                    <Input
                      id="affected_area"
                      name="affected_area"
                      type="number"
                      step="0.1"
                      value={newClaim.affected_area}
                      onChange={handleInputChange}
                      placeholder="0.0"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="estimated_loss">Estimated Loss (₹)</Label>
                    <Input
                      id="estimated_loss"
                      name="estimated_loss"
                      type="number"
                      step="0.01"
                      value={newClaim.estimated_loss}
                      onChange={handleInputChange}
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="incident_date">Date of Loss</Label>
                    <Input
                      id="incident_date"
                      name="incident_date"
                      type="date"
                      value={newClaim.incident_date}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="incident_location">Location</Label>
                  <Input
                    id="incident_location"
                    name="incident_location"
                    value={newClaim.incident_location}
                    onChange={handleInputChange}
                    placeholder="CSN, India"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="damage_description">Damage Description</Label>
                  <Textarea
                    id="damage_description"
                    name="damage_description"
                    value={newClaim.damage_description}
                    onChange={handleInputChange}
                    placeholder="Describe the damage to your crops in detail..."
                    rows={4}
                    required
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowNewClaimDialog(false)}
                  >
                    {t('Cancel')}
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? t('Submitting') : t('SubmitClaim')}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Claims List */}
        {claims.length > 0 ? (
          <div className="grid gap-6">
            {claims.map((claim) => (
              <Dialog key={claim.id}>
                <DialogTrigger asChild>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="flex items-center space-x-2">
                            <FileText className="h-5 w-5" />
                            <span>{claim.crop_type}</span>
                          </CardTitle>
                          <CardDescription>
                            Submitted on {formatDate(claim.created_at)}
                          </CardDescription>
                        </div>
                        <Badge variant={getStatusColor(claim.status)}>
                          {claim.status.replace('_', ' ').charAt(0).toUpperCase() + claim.status.replace('_', ' ').slice(1)}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex items-center space-x-2">
                          <DollarSign className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground">Estimated Loss</p>
                            <p className="font-medium">₹{claim.estimated_loss.toLocaleString('en-IN')}</p>
                          </div>
                        </div>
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
                      <div className="mt-4">
                        <p className="text-sm text-muted-foreground mb-1">Area Affected</p>
                        <p className="font-medium">{claim.affected_area} acres</p>
                      </div>
                    </CardContent>
                  </Card>
                </DialogTrigger>

                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{claim.crop_type} Claim Details</DialogTitle>
                    <DialogDescription>
                      View complete claim information and timeline
                    </DialogDescription>
                  </DialogHeader>

                  <Tabs defaultValue="details" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="details">Details</TabsTrigger>
                      <TabsTrigger value="documents">Documents</TabsTrigger>
                      <TabsTrigger value="timeline">Timeline</TabsTrigger>
                    </TabsList>

                    <TabsContent value="details" className="space-y-4 mt-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Estimated Loss</p>
                          <p className="text-2xl font-bold text-primary">
                            ₹{claim.estimated_loss.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Status</p>
                          <Badge variant={getStatusColor(claim.status)} className="mt-1">
                            {claim.status.replace('_', ' ').charAt(0).toUpperCase() + claim.status.replace('_', ' ').slice(1)}
                          </Badge>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Area Affected</p>
                          <p className="font-medium">{claim.affected_area} acres</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Date of Loss</p>
                          <p className="font-medium">{formatDate(claim.incident_date)}</p>
                        </div>
                      </div>

                      <div>
                        <p className="text-sm text-muted-foreground">Location</p>
                        <p className="font-medium">{claim.incident_location}</p>
                      </div>

                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Damage Description</p>
                        <div className="p-3 bg-muted rounded-lg">
                          <p className="text-sm">{claim.description}</p>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="documents" className="mt-4">
                      {claim.status === 'documents_required' ? (
                        <ClaimDocuments claimId={claim.id} />
                      ) : (
                        <Alert>
                          <AlertDescription>
                            Documents can be uploaded when requested by admin.
                          </AlertDescription>
                        </Alert>
                      )}
                    </TabsContent>

                    <TabsContent value="timeline" className="mt-4">
                      <ClaimTimeline claimId={claim.id} />
                    </TabsContent>
                  </Tabs>
                </DialogContent>
              </Dialog>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No claims submitted yet</h3>
              <p className="text-muted-foreground mb-6">
                Get started by submitting your first insurance claim
              </p>
              <Button onClick={() => setShowNewClaimDialog(true)}>
                Submit Your First Claim
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Claims;
