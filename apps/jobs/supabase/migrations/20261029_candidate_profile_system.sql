-- ==============================================================================
-- ToolOut Jobs — Candidate Profile & Security Hardening Migration
-- File: supabase/migrations/20261029_candidate_profile_system.sql
-- Status: STAGING DEPLOYMENT
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Security Remediation: Table Grants & Column-Level Privilege Lockdown
-- ------------------------------------------------------------------------------
-- Revoke all table-level write privileges from client roles on employer_profiles
REVOKE ALL ON public.employer_profiles FROM anon, authenticated;

-- Grant SELECT, INSERT to authenticated for employer profile creation
GRANT SELECT, INSERT ON public.employer_profiles TO authenticated;

-- Grant UPDATE ONLY ON PERMITTED COLUMNS to authenticated.
-- verification_status, user_id, and created_at are strictly excluded!
GRANT UPDATE (
  company_name,
  company_website,
  company_size,
  industry,
  full_name,
  job_title,
  updated_at
) ON public.employer_profiles TO authenticated;

-- Trigger defense: unconditional block on authenticated user JWTs modifying verification_status
CREATE OR REPLACE FUNCTION public.enforce_employer_verification_protection()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.verification_status IS DISTINCT FROM OLD.verification_status THEN
    IF (coalesce(auth.role(), '') = 'authenticated') THEN
      RAISE EXCEPTION 'Access Denied: verification_status cannot be modified directly by client updates.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS tr_employer_profiles_verification_lock ON public.employer_profiles;
CREATE TRIGGER tr_employer_profiles_verification_lock
  BEFORE UPDATE ON public.employer_profiles
  FOR EACH ROW EXECUTE FUNCTION public.enforce_employer_verification_protection();

-- Clean RLS update policy for employer_profiles
DROP POLICY IF EXISTS "employer_profiles_update_own" ON public.employer_profiles;
CREATE POLICY "employer_profiles_update_own" ON public.employer_profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- 2. Dedicated Administrative Approval RPC (Role Invariant Preservation)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_set_employer_verification_status(
  p_target_user_id UUID,
  p_new_status TEXT
)
RETURNS JSONB AS $$
DECLARE
  v_updated_rows INTEGER;
  v_current_role TEXT;
BEGIN
  -- Strict caller verification: only service_role or database owner can invoke
  IF (coalesce(auth.role(), '') != 'service_role' AND session_user != 'postgres') THEN
    RAISE EXCEPTION 'Access Denied: Only service-role administrative callers may invoke this procedure.';
  END IF;

  IF p_new_status NOT IN ('pending_verification', 'verified', 'rejected') THEN
    RAISE EXCEPTION 'Invalid verification status: %', p_new_status;
  END IF;

  UPDATE public.employer_profiles
  SET 
    verification_status = p_new_status,
    updated_at = NOW()
  WHERE user_id = p_target_user_id;
  
  GET DIAGNOSTICS v_updated_rows = ROW_COUNT;
  IF v_updated_rows = 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Employer profile not found');
  END IF;

  SELECT role INTO v_current_role 
  FROM public.user_roles 
  WHERE user_id = p_target_user_id;

  -- Role Invariants: Never overwrite admin. Only change employer to candidate on rejection.
  IF p_new_status = 'verified' THEN
    IF v_current_role IS NULL THEN
      INSERT INTO public.user_roles (user_id, role) VALUES (p_target_user_id, 'employer');
    ELSIF v_current_role != 'admin' THEN
      UPDATE public.user_roles SET role = 'employer', updated_at = NOW() WHERE user_id = p_target_user_id;
    END IF;
  ELSIF p_new_status = 'rejected' THEN
    IF v_current_role = 'employer' THEN
      UPDATE public.user_roles SET role = 'candidate', updated_at = NOW() WHERE user_id = p_target_user_id;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'success', true, 
    'user_id', p_target_user_id, 
    'new_status', p_new_status,
    'current_role', coalesce(v_current_role, 'employer')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

REVOKE ALL ON FUNCTION public.admin_set_employer_verification_status(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_employer_verification_status(UUID, TEXT) TO service_role;

-- ------------------------------------------------------------------------------
-- 3. Additive columns for public.candidate_profiles
-- ------------------------------------------------------------------------------
ALTER TABLE public.candidate_profiles
  ADD COLUMN IF NOT EXISTS state TEXT,
  ADD COLUMN IF NOT EXISTS pin_code TEXT,
  ADD COLUMN IF NOT EXISTS photo_url TEXT,
  ADD COLUMN IF NOT EXISTS linkedin_url TEXT,
  ADD COLUMN IF NOT EXISTS portfolio_url TEXT,
  ADD COLUMN IF NOT EXISTS github_url TEXT,
  ADD COLUMN IF NOT EXISTS career_summary TEXT,
  ADD COLUMN IF NOT EXISTS total_experience_months INTEGER DEFAULT 0 CHECK (total_experience_months >= 0),
  ADD COLUMN IF NOT EXISTS employment_status TEXT CHECK (employment_status IN ('employed', 'unemployed', 'student', 'freelancer', 'notice_period')),
  ADD COLUMN IF NOT EXISTS current_company TEXT,
  ADD COLUMN IF NOT EXISTS current_job_title TEXT,
  ADD COLUMN IF NOT EXISTS notice_period_days INTEGER CHECK (notice_period_days >= 0),
  ADD COLUMN IF NOT EXISTS current_salary NUMERIC(12, 2) CHECK (current_salary >= 0),
  ADD COLUMN IF NOT EXISTS expected_salary NUMERIC(12, 2) CHECK (expected_salary >= 0),
  ADD COLUMN IF NOT EXISTS salary_currency TEXT DEFAULT 'INR',
  ADD COLUMN IF NOT EXISTS pay_period TEXT DEFAULT 'yearly' CHECK (pay_period IN ('yearly', 'monthly', 'hourly')),
  ADD COLUMN IF NOT EXISTS career_gap_reason TEXT,
  ADD COLUMN IF NOT EXISTS profile_visibility TEXT DEFAULT 'employers_only' CHECK (profile_visibility IN ('public', 'employers_only', 'private')),
  ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS onboarding_step INTEGER NOT NULL DEFAULT 1 CHECK (onboarding_step BETWEEN 1 AND 7);

-- ------------------------------------------------------------------------------
-- 4. Experiences Table
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.candidate_experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company_name TEXT NOT NULL,
  job_title TEXT NOT NULL,
  department TEXT,
  industry TEXT,
  employment_type TEXT DEFAULT 'full_time' CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'internship', 'freelance')),
  work_location TEXT,
  location_type TEXT DEFAULT 'onsite' CHECK (location_type IN ('onsite', 'hybrid', 'remote')),
  start_date DATE NOT NULL,
  end_date DATE,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  responsibilities TEXT,
  technologies TEXT[] DEFAULT '{}',
  project_links TEXT[] DEFAULT '{}',
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT check_experience_dates CHECK (
    (is_current = TRUE AND end_date IS NULL) OR 
    (is_current = FALSE AND end_date IS NOT NULL AND end_date >= start_date)
  )
);

ALTER TABLE public.candidate_experiences ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.candidate_experiences FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.candidate_experiences TO authenticated;

DROP POLICY IF EXISTS "candidate_experiences_owner_all" ON public.candidate_experiences;
CREATE POLICY "candidate_experiences_owner_all" ON public.candidate_experiences
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_candidate_experiences_user ON public.candidate_experiences(user_id);

-- ------------------------------------------------------------------------------
-- 5. Education Table
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.candidate_education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  education_level TEXT NOT NULL,
  degree TEXT NOT NULL,
  specialization TEXT,
  institution TEXT NOT NULL,
  board_or_university TEXT,
  start_date DATE,
  end_date DATE,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  grade_type TEXT CHECK (grade_type IN ('percentage', 'cgpa', 'gpa', 'grade')),
  grade_value TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT check_education_dates CHECK (
    start_date IS NULL OR end_date IS NULL OR is_current = TRUE OR end_date >= start_date
  )
);

ALTER TABLE public.candidate_education ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.candidate_education FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.candidate_education TO authenticated;

DROP POLICY IF EXISTS "candidate_education_owner_all" ON public.candidate_education;
CREATE POLICY "candidate_education_owner_all" ON public.candidate_education
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_candidate_education_user ON public.candidate_education(user_id);

-- ------------------------------------------------------------------------------
-- 6. Skills Table
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.candidate_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT DEFAULT 'technical' CHECK (category IN ('technical', 'soft')),
  proficiency TEXT CHECK (proficiency IN ('beginner', 'intermediate', 'expert')),
  years_experience NUMERIC(3, 1) CHECK (years_experience >= 0),
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_candidate_skill UNIQUE (user_id, name)
);

ALTER TABLE public.candidate_skills ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.candidate_skills FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.candidate_skills TO authenticated;

DROP POLICY IF EXISTS "candidate_skills_owner_all" ON public.candidate_skills;
CREATE POLICY "candidate_skills_owner_all" ON public.candidate_skills
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_candidate_skills_user ON public.candidate_skills(user_id);

-- ------------------------------------------------------------------------------
-- 7. Projects Table
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.candidate_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  role TEXT,
  technologies TEXT[] DEFAULT '{}',
  live_url TEXT,
  github_url TEXT,
  start_date DATE,
  end_date DATE,
  is_ongoing BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.candidate_projects ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.candidate_projects FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.candidate_projects TO authenticated;

DROP POLICY IF EXISTS "candidate_projects_owner_all" ON public.candidate_projects;
CREATE POLICY "candidate_projects_owner_all" ON public.candidate_projects
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_candidate_projects_user ON public.candidate_projects(user_id);

-- ------------------------------------------------------------------------------
-- 8. Certifications Table
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.candidate_certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  issuing_organization TEXT NOT NULL,
  issue_date DATE,
  expiration_date DATE,
  does_not_expire BOOLEAN DEFAULT FALSE,
  credential_id TEXT,
  credential_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.candidate_certifications ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.candidate_certifications FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.candidate_certifications TO authenticated;

DROP POLICY IF EXISTS "candidate_certifications_owner_all" ON public.candidate_certifications;
CREATE POLICY "candidate_certifications_owner_all" ON public.candidate_certifications
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_candidate_certifications_user ON public.candidate_certifications(user_id);

-- ------------------------------------------------------------------------------
-- 9. Resumes Table (Cloudflare R2 Object Metadata Only)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.candidate_resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  r2_object_key TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size_bytes INTEGER NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 10485760),
  mime_type TEXT NOT NULL CHECK (mime_type IN ('application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')),
  resume_title TEXT NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.candidate_resumes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.candidate_resumes FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.candidate_resumes TO authenticated;

DROP POLICY IF EXISTS "candidate_resumes_owner_all" ON public.candidate_resumes;
CREATE POLICY "candidate_resumes_owner_all" ON public.candidate_resumes
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_candidate_resumes_user ON public.candidate_resumes(user_id);

CREATE UNIQUE INDEX IF NOT EXISTS uq_candidate_primary_resume 
  ON public.candidate_resumes(user_id) 
  WHERE (is_primary = TRUE);

-- ------------------------------------------------------------------------------
-- 10. Job Preferences Table
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.candidate_preferences (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  desired_job_titles TEXT[] DEFAULT '{}',
  desired_industries TEXT[] DEFAULT '{}',
  desired_employment_types TEXT[] DEFAULT '{}',
  preferred_locations TEXT[] DEFAULT '{}',
  relocation_preference BOOLEAN DEFAULT TRUE,
  work_arrangement TEXT[] DEFAULT '{remote,hybrid,onsite}',
  expected_salary_min NUMERIC(12, 2) CHECK (expected_salary_min >= 0),
  expected_salary_max NUMERIC(12, 2) CHECK (expected_salary_max >= expected_salary_min),
  salary_currency TEXT DEFAULT 'INR',
  available_from DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.candidate_preferences ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.candidate_preferences FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.candidate_preferences TO authenticated;

DROP POLICY IF EXISTS "candidate_preferences_owner_all" ON public.candidate_preferences;
CREATE POLICY "candidate_preferences_owner_all" ON public.candidate_preferences
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- 11. Triggers for updated_at
-- ------------------------------------------------------------------------------
DROP TRIGGER IF EXISTS tr_candidate_experiences_updated_at ON public.candidate_experiences;
CREATE TRIGGER tr_candidate_experiences_updated_at BEFORE UPDATE ON public.candidate_experiences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS tr_candidate_education_updated_at ON public.candidate_education;
CREATE TRIGGER tr_candidate_education_updated_at BEFORE UPDATE ON public.candidate_education
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS tr_candidate_projects_updated_at ON public.candidate_projects;
CREATE TRIGGER tr_candidate_projects_updated_at BEFORE UPDATE ON public.candidate_projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS tr_candidate_resumes_updated_at ON public.candidate_resumes;
CREATE TRIGGER tr_candidate_resumes_updated_at BEFORE UPDATE ON public.candidate_resumes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS tr_candidate_preferences_updated_at ON public.candidate_preferences;
CREATE TRIGGER tr_candidate_preferences_updated_at BEFORE UPDATE ON public.candidate_preferences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
