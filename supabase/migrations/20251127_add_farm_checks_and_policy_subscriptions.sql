-- Migration: Add farm_checks and policy_subscriptions tables
-- Run this in your Supabase SQL editor or via psql connected to your DB.

-- 1) farm_checks: stores results of pre-claim photo analysis
CREATE TABLE IF NOT EXISTS public.farm_checks (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  file_path text,
  damage_percent integer,
  notes text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_farm_checks_user_id ON public.farm_checks(user_id);

-- 2) policy_subscriptions: track which users have started/activated a policy
CREATE TABLE IF NOT EXISTS public.policy_subscriptions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  policy_id uuid REFERENCES public.policies(id) ON DELETE SET NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'active',
  started_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_policy_subscriptions_user_id ON public.policy_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_policy_subscriptions_policy_id ON public.policy_subscriptions(policy_id);

-- 3) (Optional) If you don't have a 'farm-documents' storage bucket, create it via Supabase CLI or UI.
-- CLI (run locally with supabase CLI installed):
-- supabase storage create-bucket farm-documents --public false

-- 4) Notes / recommendations:
-- - The app expects a storage bucket named 'farm-documents'. Create it if missing.
-- - The app uploads farm images to this bucket and inserts records into 'farm_checks'.
-- - The existing 'policies' table is used to list available policies. If that table does not exist, create it with fields similar to:
--   CREATE TABLE public.policies (
--     id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
--     name text NOT NULL,
--     description text,
--     coverage_amount numeric,
--     premium_amount numeric,
--     status text DEFAULT 'active',
--     created_at timestamptz DEFAULT now()
--   );

-- 5) If you want RLS and triggers (recommended):
-- - Add policies to restrict insert/select to authorized users, or ensure your Supabase anon key has appropriate policies.

-- 6) Rollback (drop tables) if needed:
-- DROP TABLE IF EXISTS public.farm_checks;
-- DROP TABLE IF EXISTS public.policy_subscriptions;

-- End of migration
