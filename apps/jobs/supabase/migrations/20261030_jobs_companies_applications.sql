-- ==============================================================================
-- ToolOut Jobs — Companies, Job Listings & Job Applications Schema Migration
-- Migration: 20261030_jobs_companies_applications.sql
-- Status: STAGING DEPLOYMENT
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Companies Table
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  logo_url TEXT,
  website_url TEXT,
  careers_url TEXT,
  description TEXT,
  headquarters TEXT,
  company_size TEXT,
  industry TEXT,
  verification_status TEXT NOT NULL DEFAULT 'unverified'
    CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected')),
  application_method TEXT NOT NULL DEFAULT 'external'
    CHECK (application_method IN ('internal', 'external', 'both')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_companies_slug ON public.companies(slug);
CREATE INDEX IF NOT EXISTS idx_companies_verification ON public.companies(verification_status);

-- ------------------------------------------------------------------------------
-- 2. Jobs Table
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL,
  employer_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  
  -- Job Info
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  requirements TEXT,
  responsibilities TEXT,
  skills TEXT[] DEFAULT '{}',
  
  -- Location & Work Mode
  location TEXT NOT NULL,
  work_arrangement TEXT NOT NULL DEFAULT 'hybrid'
    CHECK (work_arrangement IN ('remote', 'hybrid', 'onsite')),
  employment_type TEXT NOT NULL DEFAULT 'full_time'
    CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'internship', 'freelance')),
  experience_level TEXT NOT NULL DEFAULT 'mid'
    CHECK (experience_level IN ('entry', 'mid', 'senior', 'lead', 'executive')),
  
  -- Compensation
  min_salary NUMERIC(12, 2) CHECK (min_salary >= 0),
  max_salary NUMERIC(12, 2) CHECK (max_salary >= min_salary),
  salary_currency TEXT NOT NULL DEFAULT 'INR',
  salary_visible BOOLEAN NOT NULL DEFAULT TRUE,
  
  -- Sourcing & Attribution
  application_type TEXT NOT NULL DEFAULT 'external'
    CHECK (application_type IN ('internal', 'external')),
  source_provider TEXT NOT NULL DEFAULT 'internal'
    CHECK (source_provider IN ('internal', 'arbeitnow', 'remoteok', 'corporate_feed', 'manual_import')),
  source_name TEXT NOT NULL DEFAULT 'ToolOut Jobs',
  external_job_id TEXT,
  canonical_url TEXT,
  apply_url TEXT,
  last_verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Status & Lifecycle
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('draft', 'active', 'paused', 'expired', 'closed')),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Deduplication constraint on external sources
  CONSTRAINT uq_jobs_provider_external_id UNIQUE (source_provider, external_job_id)
);

CREATE INDEX IF NOT EXISTS idx_jobs_status_active ON public.jobs(status) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_jobs_company ON public.jobs(company_id);
CREATE INDEX IF NOT EXISTS idx_jobs_work_arrangement ON public.jobs(work_arrangement);
CREATE INDEX IF NOT EXISTS idx_jobs_employment_type ON public.jobs(employment_type);
CREATE INDEX IF NOT EXISTS idx_jobs_experience_level ON public.jobs(experience_level);
CREATE INDEX IF NOT EXISTS idx_jobs_created_at ON public.jobs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_canonical_url ON public.jobs(canonical_url);

-- ------------------------------------------------------------------------------
-- 3. Job Applications Table
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.job_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  resume_id UUID REFERENCES public.candidate_resumes(id) ON DELETE SET NULL,
  
  -- Application Mode & Status
  application_type TEXT NOT NULL DEFAULT 'internal'
    CHECK (application_type IN ('internal', 'external_click')),
  status TEXT NOT NULL DEFAULT 'submitted'
    CHECK (status IN ('submitted', 'under_review', 'shortlisted', 'rejected', 'external_clicked', 'withdrawn')),
  
  -- Candidate Snapshot for durable record
  candidate_email TEXT,
  candidate_name TEXT,
  cover_note TEXT,
  
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  external_redirected_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Deduplication constraint: Candidate can apply once per job
  CONSTRAINT uq_job_applications_user_job UNIQUE (user_id, job_id)
);

CREATE INDEX IF NOT EXISTS idx_job_applications_user ON public.job_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_job_applications_job ON public.job_applications(job_id);
CREATE INDEX IF NOT EXISTS idx_job_applications_status ON public.job_applications(status);

-- ------------------------------------------------------------------------------
-- 4. Row Level Security Policies
-- ------------------------------------------------------------------------------

-- Enable RLS
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;

-- Companies: Public readable
DROP POLICY IF EXISTS "companies_select_public" ON public.companies;
CREATE POLICY "companies_select_public" ON public.companies
  FOR SELECT TO anon, authenticated
  USING (true);

-- Jobs: Public can view active jobs; Employers can view their own drafts/jobs
DROP POLICY IF EXISTS "jobs_select_public" ON public.jobs;
CREATE POLICY "jobs_select_public" ON public.jobs
  FOR SELECT TO anon, authenticated
  USING (
    status = 'active'
    OR (auth.uid() IS NOT NULL AND employer_user_id = auth.uid())
  );

-- Job Applications:
-- 1. Candidates can view ONLY their own applications
DROP POLICY IF EXISTS "job_applications_select_own" ON public.job_applications;
CREATE POLICY "job_applications_select_own" ON public.job_applications
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- 2. Candidates can insert their own application
DROP POLICY IF EXISTS "job_applications_insert_own" ON public.job_applications;
CREATE POLICY "job_applications_insert_own" ON public.job_applications
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 3. Candidates can withdraw (update status to 'withdrawn') only their own application
DROP POLICY IF EXISTS "job_applications_update_own" ON public.job_applications;
CREATE POLICY "job_applications_update_own" ON public.job_applications
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id AND status = 'withdrawn');

-- ------------------------------------------------------------------------------
-- 5. Explicit Privilege Grants
-- ------------------------------------------------------------------------------
GRANT SELECT ON public.companies TO anon, authenticated;
GRANT SELECT ON public.jobs TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.job_applications TO authenticated;

-- Service role retains full bypass capabilities for ingestion and administrative management.
