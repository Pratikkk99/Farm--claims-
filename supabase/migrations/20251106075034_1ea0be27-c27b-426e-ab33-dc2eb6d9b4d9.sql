-- Create storage bucket for claim documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('claim-documents', 'claim-documents', false);

-- Create claim_documents table
CREATE TABLE IF NOT EXISTS public.claim_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id uuid NOT NULL REFERENCES public.claims(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  document_type text NOT NULL CHECK (document_type IN ('claim_form', 'aadhaar_front', 'aadhaar_back', 'land_ownership', 'bank_details', 'sowing_certificate')),
  file_path text NOT NULL,
  file_name text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(claim_id, document_type)
);

-- Enable RLS on claim_documents
ALTER TABLE public.claim_documents ENABLE ROW LEVEL SECURITY;

-- Users can view their own documents
CREATE POLICY "Users can view their own claim documents"
ON public.claim_documents
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own documents
CREATE POLICY "Users can upload their own claim documents"
ON public.claim_documents
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Admins can view all documents
CREATE POLICY "Admins can view all claim documents"
ON public.claim_documents
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Storage policies for claim documents
CREATE POLICY "Users can upload their claim documents"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'claim-documents' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their own claim documents"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'claim-documents' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Admins can view all claim documents"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'claim-documents' AND
  has_role(auth.uid(), 'admin'::app_role)
);