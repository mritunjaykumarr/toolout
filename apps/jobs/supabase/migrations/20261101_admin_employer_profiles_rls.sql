-- ==============================================================================
-- Migration: 20261101_admin_employer_profiles_rls.sql
-- Description: Allow authenticated Administrators to view all employer_profiles
-- ==============================================================================

-- 1. Grant SELECT on employer_profiles to authenticated role
GRANT SELECT ON public.employer_profiles TO authenticated;

-- 2. Add RLS policy allowing Admins to read all employer profiles
DROP POLICY IF EXISTS "employer_profiles_select_admin" ON public.employer_profiles;
CREATE POLICY "employer_profiles_select_admin" ON public.employer_profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

