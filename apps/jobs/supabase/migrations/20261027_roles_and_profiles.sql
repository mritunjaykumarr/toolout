-- ==============================================================================
-- ToolOut Jobs — Additive Schema Proposal for Roles & Profiles
-- File: jobs_toolout/supabase/migrations/20261027_roles_and_profiles.sql
-- Status: PROPOSAL — DO NOT RUN IN PRODUCTION WITHOUT EXPLICIT APPROVAL
-- ==============================================================================
--
-- Safety Guarantees:
-- 1. PURELY ADDITIVE: Does NOT modify, drop, or alter existing public.profiles,
--    public.user_preferences, or public.contact_messages.
-- 2. Strict Foreign Keys: References auth.users(id) on delete cascade.
-- 3. Row Level Security: Enabled on all tables. Candidates and Employers can only
--    read and update their own records.
-- 4. Idempotent: Uses IF NOT EXISTS and DROP POLICY IF EXISTS.
-- 5. Compatible with shared auth.users identity across the ToolOut ecosystem.
-- ==============================================================================

-- 1. Candidate Profiles (Additive)
CREATE TABLE IF NOT EXISTS public.candidate_profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  headline TEXT,
  phone TEXT,
  city TEXT,
  country TEXT,
  experience_years NUMERIC(4, 1),
  primary_role TEXT,
  skills TEXT[] DEFAULT '{}',
  bio TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.candidate_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "candidate_profiles_select_own" ON public.candidate_profiles;
CREATE POLICY "candidate_profiles_select_own" ON public.candidate_profiles
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "candidate_profiles_insert_own" ON public.candidate_profiles;
CREATE POLICY "candidate_profiles_insert_own" ON public.candidate_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "candidate_profiles_update_own" ON public.candidate_profiles;
CREATE POLICY "candidate_profiles_update_own" ON public.candidate_profiles
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 2. Employer Profiles (Additive)
CREATE TABLE IF NOT EXISTS public.employer_profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  company_name TEXT NOT NULL,
  company_website TEXT,
  company_size TEXT,
  industry TEXT,
  full_name TEXT,
  job_title TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending_verification'
    CHECK (verification_status IN ('pending_verification', 'verified', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.employer_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "employer_profiles_select_own" ON public.employer_profiles;
CREATE POLICY "employer_profiles_select_own" ON public.employer_profiles
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "employer_profiles_insert_own" ON public.employer_profiles;
CREATE POLICY "employer_profiles_insert_own" ON public.employer_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "employer_profiles_update_own" ON public.employer_profiles;
CREATE POLICY "employer_profiles_update_own" ON public.employer_profiles
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 3. Automatic updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_candidate_profiles_updated_at ON public.candidate_profiles;
CREATE TRIGGER tr_candidate_profiles_updated_at
  BEFORE UPDATE ON public.candidate_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS tr_employer_profiles_updated_at ON public.employer_profiles;
CREATE TRIGGER tr_employer_profiles_updated_at
  BEFORE UPDATE ON public.employer_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
