// Supabase Edge Function (Deno) to analyze images and documents using Google Vision API
// Expects JSON body: { imageUrls?: string[], documentUrls?: string[] }
// Requires environment variable GOOGLE_API_KEY to be set (do NOT commit your API key).

import { serve } from 'std/server';

const GOOGLE_API_KEY = Deno.env.get('GOOGLE_API_KEY') || '';

if (!GOOGLE_API_KEY) {
  console.warn('GOOGLE_API_KEY is not set. The function will fail without it.');
}

async function callVisionAnnotate(imageUri: string, features: any[]) {
  const url = `https://vision.googleapis.com/v1/images:annotate?key=${GOOGLE_API_KEY}`;
  const body = {
    requests: [
      {
        image: { source: { imageUri } },
        features,
      },
    ],
  };

  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Vision API error: ${resp.status} ${text}`);
  }

  const json = await resp.json();
  return json;
}

serve(async (req) => {
  try {
    if (req.method !== 'POST') return new Response('Only POST supported', { status: 405 });
    const payload = await req.json();
    const { imageUrls = [], documentUrls = [] } = payload;

    const results: any = { images: [], documents: [] };

    // Analyze images for crop damage (label detection + safe search)
    for (const uri of imageUrls) {
      try {
        const resp = await callVisionAnnotate(uri, [
          { type: 'LABEL_DETECTION', maxResults: 10 },
          { type: 'SAFE_SEARCH_DETECTION', maxResults: 1 },
        ]);

        const labels = resp.responses?.[0]?.labelAnnotations || [];
        const labelDescriptions = labels.map((l: any) => l.description.toLowerCase());

        // Very simple heuristic: presence of 'plant'/'crop'/'leaf' lowers damage; 'disease' or 'wilt' increases damage
        let score = 50; // base
        for (const d of labelDescriptions) {
          if (d.includes('plant') || d.includes('crop') || d.includes('leaf') || d.includes('green')) score -= 20;
          if (d.includes('wilt') || d.includes('disease') || d.includes('drought') || d.includes('dry')) score += 25;
          if (d.includes('flood') || d.includes('water')) score += 20;
        }

        // Clamp
        score = Math.max(0, Math.min(100, score));

        results.images.push({ uri, score, labels: labelDescriptions });
      } catch (e) {
        results.images.push({ uri, error: String(e) });
      }
    }

    // Analyze documents: OCR and keyword checks
    for (const uri of documentUrls) {
      try {
        const resp = await callVisionAnnotate(uri, [
          { type: 'DOCUMENT_TEXT_DETECTION', maxResults: 1 }
        ]);

        const text = resp.responses?.[0]?.fullTextAnnotation?.text || '';
        const lower = text.toLowerCase();

        // Keywords we expect in typical documents
        const requiredKeys = ['aadhaar', 'aadhar', 'account', 'ifsc', 'bank', 'land', 'ownership', 'ration', 'voter'];
        let found = 0;
        for (const k of requiredKeys) if (lower.includes(k)) found++;

        // correctness percentage heuristic
        const percent = Math.round((found / requiredKeys.length) * 100);

        results.documents.push({ uri, percent, excerpt: text.slice(0, 500) });
      } catch (e) {
        results.documents.push({ uri, error: String(e) });
      }
    }

    return new Response(JSON.stringify({ ok: true, results }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (err) {
    console.error('analyze-media error', err);
    return new Response(JSON.stringify({ ok: false, error: String(err) }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
});
