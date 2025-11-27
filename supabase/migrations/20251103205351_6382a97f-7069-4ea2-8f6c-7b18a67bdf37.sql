-- Create claim status history table for tracking claim updates
CREATE TABLE public.claim_status_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  claim_id UUID NOT NULL REFERENCES public.claims(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  notes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.claim_status_history ENABLE ROW LEVEL SECURITY;

-- Users can view history of their own claims
CREATE POLICY "Users can view their claim history"
ON public.claim_status_history
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.claims
    WHERE claims.id = claim_status_history.claim_id
    AND claims.user_id = auth.uid()
  )
);

-- Admins can view all claim history
CREATE POLICY "Admins can view all claim history"
ON public.claim_status_history
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Admins can insert claim history
CREATE POLICY "Admins can insert claim history"
ON public.claim_status_history
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create trigger to automatically log status changes
CREATE OR REPLACE FUNCTION log_claim_status_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Only log if status actually changed
  IF (TG_OP = 'INSERT') OR (OLD.status IS DISTINCT FROM NEW.status) THEN
    INSERT INTO public.claim_status_history (claim_id, status, notes, created_by)
    VALUES (NEW.id, NEW.status, 
      CASE 
        WHEN TG_OP = 'INSERT' THEN 'Claim submitted'
        WHEN NEW.status = 'approved' THEN 'Claim approved by admin'
        WHEN NEW.status = 'rejected' THEN 'Claim rejected by admin'
        WHEN NEW.status = 'under_review' THEN 'Claim is under review'
        WHEN NEW.status = 'documents_required' THEN 'Additional documents required'
        ELSE 'Status updated'
      END,
      auth.uid()
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER track_claim_status_changes
AFTER INSERT OR UPDATE OF status ON public.claims
FOR EACH ROW
EXECUTE FUNCTION log_claim_status_change();