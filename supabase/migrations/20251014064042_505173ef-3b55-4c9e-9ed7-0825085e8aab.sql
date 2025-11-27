-- Create role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'farmer');

-- Create user_roles table for role-based access control
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Create policies table
CREATE TABLE public.policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  coverage_amount NUMERIC NOT NULL,
  premium_amount NUMERIC NOT NULL,
  duration_months INTEGER NOT NULL,
  covered_crops TEXT[] NOT NULL,
  terms TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

ALTER TABLE public.policies ENABLE ROW LEVEL SECURITY;

-- Create claims table
CREATE TABLE public.claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  policy_id UUID REFERENCES public.policies(id) ON DELETE CASCADE,
  crop_type TEXT NOT NULL,
  affected_area NUMERIC NOT NULL,
  estimated_loss NUMERIC NOT NULL,
  incident_date DATE NOT NULL,
  incident_location TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own roles"
ON public.user_roles FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles"
ON public.user_roles FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert roles"
ON public.user_roles FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete roles"
ON public.user_roles FOR DELETE
USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for policies
CREATE POLICY "Anyone can view policies"
ON public.policies FOR SELECT
USING (true);

CREATE POLICY "Admins can insert policies"
ON public.policies FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update policies"
ON public.policies FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete policies"
ON public.policies FOR DELETE
USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for claims
CREATE POLICY "Users can view their own claims"
ON public.claims FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all claims"
ON public.claims FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can insert their own claims"
ON public.claims FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own claims"
ON public.claims FOR UPDATE
USING (auth.uid() = user_id AND status = 'pending');

CREATE POLICY "Admins can update all claims"
ON public.claims FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can delete their own pending claims"
ON public.claims FOR DELETE
USING (auth.uid() = user_id AND status = 'pending');

-- Trigger for user_roles on new user creation
CREATE OR REPLACE FUNCTION public.handle_user_role_creation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.user_id, NEW.role::app_role);
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_user_profile_created
  AFTER INSERT ON public.user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_user_role_creation();

-- Trigger for updated_at on policies
CREATE TRIGGER update_policies_updated_at
  BEFORE UPDATE ON public.policies
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger for updated_at on claims
CREATE TRIGGER update_claims_updated_at
  BEFORE UPDATE ON public.claims
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert some sample policies
INSERT INTO public.policies (name, description, coverage_amount, premium_amount, duration_months, covered_crops, terms, status) VALUES
('Basic Crop Protection', 'Essential coverage for common crop failures including drought, flood, and pest damage', 50000, 2500, 12, ARRAY['Wheat', 'Rice', 'Corn'], 'Covers up to 70% of crop value. Deductible: $1,000. Must report damage within 48 hours.', 'active'),
('Premium All-Risk Coverage', 'Comprehensive protection against all natural disasters and market price fluctuations', 150000, 7500, 12, ARRAY['Wheat', 'Rice', 'Corn', 'Soybeans', 'Cotton'], 'Covers up to 85% of crop value. No deductible. 24/7 claim support. Includes revenue protection.', 'active'),
('Organic Farming Shield', 'Specialized coverage for organic and sustainable farming practices', 75000, 4000, 12, ARRAY['Organic Vegetables', 'Organic Fruits', 'Organic Grains'], 'Covers organic certification costs. Includes pest damage and contamination. Up to 80% coverage.', 'active');