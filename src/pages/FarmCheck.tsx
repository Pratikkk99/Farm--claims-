import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

const analyzeImageClient = (file: File): Promise<number> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = () => {
      img.src = reader.result as string;
    };

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas not supported'));
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imgData.data;
        let healthy = 0;
        let total = 0;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          total += 1;
          // Simple heuristic: green dominant -> healthy
          if (g > r * 1.1 && g > b * 1.1 && g > 60) healthy += 1;
        }

        const healthyRatio = healthy / total;
        const damagePercent = Math.round((1 - healthyRatio) * 100);
        resolve(damagePercent);
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (e) => reject(e);
    reader.readAsDataURL(file);
  });
};

const FarmCheck: React.FC = () => {
  const { user } = useAuth();
  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<{ fileName: string; percent: number; url?: string }[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleFiles = (fList: FileList | null) => {
    if (!fList) return;
    setFiles(Array.from(fList));
  };

  const runAnalysis = async () => {
    if (!user) return toast({ title: 'Not signed in', description: 'Please login first', variant: 'destructive' });
    if (files.length === 0) return toast({ title: 'No images', description: 'Please upload at least one farm image.' });

    setIsAnalyzing(true);
    const out: typeof results = [];

    for (const file of files) {
      try {
        const percent = await analyzeImageClient(file);
        out.push({ fileName: file.name, percent });
      } catch (err) {
        console.error('Analyze error', err);
        out.push({ fileName: file.name, percent: -1 });
      }
    }

    setResults(out);
    setIsAnalyzing(false);
    toast({ title: 'Analysis complete', description: 'Crop damage estimates calculated.' });
  };

  const runServerAnalysis = async () => {
    if (!user) return toast({ title: 'Not signed in', description: 'Please login first', variant: 'destructive' });
    if (files.length === 0) return toast({ title: 'No images', description: 'Please upload at least one farm image.' });

    const ANALYZE_URL = import.meta.env.VITE_ANALYZE_MEDIA_URL;
    if (!ANALYZE_URL) return toast({ title: 'Server analysis not configured', description: 'Set VITE_ANALYZE_MEDIA_URL in your .env' });

    setIsAnalyzing(true);
    try {
      const signedUrls: string[] = [];
      for (const f of files) {
        const filePath = `${user.id}/farm-checks/temp-${Date.now()}-${f.name}`;
        const { error: uploadError } = await supabase.storage.from('farm-documents').upload(filePath, f, { upsert: true });
        if (uploadError) throw uploadError;

        const { data: urlData, error: urlErr } = await supabase.storage.from('farm-documents').createSignedUrl(filePath, 60);
        if (urlErr) throw urlErr;
        signedUrls.push(urlData.signedUrl);
      }

      const resp = await fetch(ANALYZE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrls: signedUrls })
      });

      const json = await resp.json();
      if (!json.ok) throw new Error(json.error || 'Analysis failed');

      const out = json.results.images.map((r: any) => ({ fileName: r.uri, percent: r.score }));
      setResults(out);
      toast({ title: 'Server Analysis Complete', description: 'Results received from AI.' });
    } catch (err: any) {
      console.error('Server analyze error', err);
      toast({ title: 'Error', description: err.message || 'Server analysis failed', variant: 'destructive' });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const saveCheck = async () => {
    if (!user) return;
    try {
      // Upload files and insert farm_checks records
      const uploaded: { fileName: string; path?: string; percent: number }[] = [];

      for (const f of files) {
        const fileExt = f.name.split('.').pop();
        const filePath = `${user.id}/farm-checks/${Date.now()}-${f.name}`;
        const { error: uploadError } = await supabase.storage.from('farm-documents').upload(filePath, f, { upsert: true });
        if (uploadError) throw uploadError;
        const result = results.find(r => r.fileName === f.name);
        uploaded.push({ fileName: f.name, path: filePath, percent: result?.percent ?? -1 });
      }

      // insert records
      const inserts = uploaded.map(u => ({ user_id: user.id, file_path: u.path, damage_percent: u.percent }));
      await supabase.from('farm_checks').insert(inserts);

      toast({ title: 'Saved', description: 'Farm check saved to your profile.' });
    } catch (err: any) {
      console.error('Save check error', err);
      toast({ title: 'Error', description: err.message || 'Failed to save farm check', variant: 'destructive' });
    }
  };

  const createClaimFromAnalysis = async () => {
    if (!user) return;
    if (results.length === 0) return toast({ title: 'No analysis', description: 'Run analysis first.' });

    // Aggregate damage percent across images
    const valid = results.filter(r => r.percent >= 0);
    const avgDamage = valid.reduce((s, r) => s + r.percent, 0) / Math.max(1, valid.length);
    const estimatedLoss = Math.round(avgDamage * 1000); // heuristic: 1% -> ₹1000

    try {
      const { data, error } = await supabase.from('claims').insert({
        user_id: user.id,
        crop_type: 'Unknown',
        affected_area: 0,
        description: `Auto-generated from farm-check (damage ${Math.round(avgDamage)}%)`,
        estimated_loss: estimatedLoss,
        incident_date: new Date().toISOString(),
        incident_location: 'Unknown',
        status: 'pending'
      }).select().single();

      if (error) throw error;
      toast({ title: 'Claim created', description: 'A claim was created from analysis.' });
      navigate('/claims');
    } catch (err: any) {
      console.error('Create claim error', err);
      toast({ title: 'Error', description: err.message || 'Failed to create claim', variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-4xl mx-auto px-4">
        <Card>
          <CardHeader>
            <CardTitle>Farm Check - Pre-claim Photo Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <input type="file" accept="image/*" multiple onChange={(e) => handleFiles(e.target.files)} />
              </div>

              <div>
                <Button onClick={runAnalysis} disabled={isAnalyzing || files.length === 0}>
                  {isAnalyzing ? 'Analyzing...' : 'Run Analysis'}
                </Button>
                <Button variant="outline" onClick={saveCheck} className="ml-2" disabled={results.length === 0}>Save Check</Button>
                <Button variant="secondary" onClick={createClaimFromAnalysis} className="ml-2" disabled={results.length === 0}>Create Claim from Analysis</Button>
              </div>

              <div>
                {results.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No results yet</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {results.map((r) => (
                      <div key={r.fileName} className="border rounded p-3">
                        <p className="font-medium">{r.fileName}</p>
                        <p className="text-sm">Estimated Damage: {r.percent >= 0 ? `${r.percent}%` : 'Error'}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FarmCheck;
