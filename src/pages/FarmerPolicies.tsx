import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface Policy {
  id: string;
  name: string;
  description: string;
  coverage_amount: number;
  premium_amount: number;
}

interface Subscription {
  id: string;
  policy_id: string;
  user_id: string;
  status: string;
  started_at: string;
}

const FarmerPolicies: React.FC = () => {
  const { user } = useAuth();
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    if (!user) return;
    fetchPolicies();
    fetchSubscriptions();

    const channel = supabase
      .channel('policy-subscriptions')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'policy_subscriptions', filter: `user_id=eq.${user.id}` },
        () => fetchSubscriptions()
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [user]);

  const fetchPolicies = async () => {
    const { data, error } = await supabase.from('policies').select('*').eq('status', 'active');
    if (error) console.error(error);
    else setPolicies(data || []);
  };

  const fetchSubscriptions = async () => {
    if (!user) return;
    const { data, error } = await supabase.from('policy_subscriptions').select('*').eq('user_id', user.id);
    if (error) console.error(error);
    else setSubscriptions(data || []);
  };

  const startPolicy = async (policyId: string) => {
    if (!user) return;
    try {
      const { error } = await supabase.from('policy_subscriptions').insert({ policy_id: policyId, user_id: user.id, status: 'active' });
      if (error) throw error;
      toast({ title: 'Policy activated', description: 'Your policy has been started.' });
      fetchSubscriptions();
    } catch (err: any) {
      console.error(err);
      toast({ title: 'Error', description: err.message || 'Failed to start policy', variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-6xl mx-auto px-4">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Available Policies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {policies.map(p => (
                <div key={p.id} className="p-4 border rounded-lg">
                  <h4 className="font-medium">{p.name}</h4>
                  <p className="text-sm text-muted-foreground mb-2">{p.description}</p>
                  <p className="text-sm">Coverage: ₹{p.coverage_amount.toLocaleString()}</p>
                  <p className="text-sm">Premium: ₹{p.premium_amount.toLocaleString()}</p>
                  <div className="mt-3">
                    <Button onClick={() => startPolicy(p.id)}>Start Policy</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your Policies</CardTitle>
          </CardHeader>
          <CardContent>
            {subscriptions.length === 0 ? (
              <p className="text-sm text-muted-foreground">You have no active policies.</p>
            ) : (
              <div className="space-y-3">
                {subscriptions.map(s => (
                  <div key={s.id} className="p-3 border rounded-lg flex justify-between items-center">
                    <div>
                      <p className="font-medium">Subscription #{s.id}</p>
                      <p className="text-sm text-muted-foreground">Status: {s.status}</p>
                    </div>
                    <div>
                      <p className="text-sm">Started: {new Date(s.started_at || '').toLocaleString() || '—'}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FarmerPolicies;
