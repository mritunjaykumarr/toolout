-- ==============================================================================
-- ToolOut Jobs — user_roles Table Migration
-- File: supabase/migrations/20261028_user_roles.sql
-- Status: PROPOSAL — DO NOT EXECUTE WITHOUT EXPLICIT STAGING APPROVAL
-- ==============================================================================
--
-- Purpose:
--   Stores the authoritative role for each user. One row per user.
--   Roles: 'candidate', 'employer', 'admin'.
--
-- Security model:
--   - Authenticated users can SELECT their own row only.
--   - No INSERT, UPDATE, or DELETE policies exist for authenticated users.
--   - All write operations require the service-role key (which bypasses RLS).
--   - Table-level privileges are explicitly restricted: authenticated and anon
--     roles receive SELECT only. INSERT/UPDATE/DELETE are revoked.
--
-- Assumptions:
--   1. The Supabase project has auth.users populated by the existing ToolOut
--      authentication flow.
--   2. The default public schema grants have NOT been manually tightened.
--      Supabase's default grants give authenticated/anon ALL on public tables,
--      so this migration explicitly revokes write privileges.
--   3. The service_role key is never exposed to browser code. It bypasses RLS
--      entirely and retains full table privileges.
--   4. app_metadata.role remains the runtime authorization source until this
--      table is validated in staging and the application is updated to read
--      from it.
--   5. No other table named public.user_roles exists. IF NOT EXISTS is used
--      for safe re-runs, but column definitions will not be altered if the
--      table already exists with a different schema.
--
-- ==============================================================================

-- 1. Create the table
CREATE TABLE IF NOT EXISTS public.user_roles (
  user_id    UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role       TEXT NOT NULL CHECK (role IN ('candidate', 'employer', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add a comment for documentation
COMMENT ON TABLE public.user_roles IS
  'Authoritative role assignment. One row per user. Writes restricted to service-role only.';

-- 2. Enable Row Level Security
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 3. SELECT policy — authenticated users can read their own row only
DROP POLICY IF EXISTS "user_roles_select_own" ON public.user_roles;
CREATE POLICY "user_roles_select_own" ON public.user_roles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 4. No INSERT, UPDATE, or DELETE policies for authenticated or anon.
--    Without a permissive policy for those operations, RLS will deny them
--    for any role that is subject to RLS (i.e. authenticated and anon).
--    The service_role bypasses RLS entirely and can perform all operations.

-- 5. Restrict table-level privileges
--    Even though RLS blocks writes, defense-in-depth requires that the
--    table GRANT itself does not allow write operations for unprivileged
--    roles. This prevents writes if RLS is accidentally disabled.

-- Revoke all privileges first, then grant back only what is needed.
REVOKE ALL ON public.user_roles FROM anon;
REVOKE ALL ON public.user_roles FROM authenticated;

-- Grant SELECT only.
GRANT SELECT ON public.user_roles TO authenticated;
-- anon gets no access at all (not even SELECT).
-- If anonymous role listing is needed in the future, add:
--   GRANT SELECT ON public.user_roles TO anon;

-- 6. Automatic updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_user_roles_updated_at ON public.user_roles;
CREATE TRIGGER tr_user_roles_updated_at
  BEFORE UPDATE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ==============================================================================
-- Verification queries (run manually after applying to staging):
--
--   -- Confirm RLS is enabled:
--   SELECT relname, relrowsecurity, relforcerowsecurity
--     FROM pg_class WHERE relname = 'user_roles';
--
--   -- List policies:
--   SELECT policyname, cmd, roles, qual, with_check
--     FROM pg_policies WHERE tablename = 'user_roles';
--
--   -- List grants:
--   SELECT grantee, privilege_type
--     FROM information_schema.table_privileges
--     WHERE table_name = 'user_roles' AND table_schema = 'public';
--
-- ==============================================================================
