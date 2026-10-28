# Phase 02 Schema Additions Proposal — Roles & Profiles

> **STATUS: PENDING APPROVAL — DO NOT APPLY DIRECTLY TO PRODUCTION**  
> In accordance with the mandatory database restrictions, this proposal specifies the smallest safe additive schema change to support Candidate and Employer domain roles without altering or compromising existing production tables (`public.profiles`, `public.user_preferences`, `public.contact_messages`).
h
---

## 1. Existing Production Schema Assessment
Inspection of `toolout/supabase/setup.sql` confirms:
- `auth.users`: Core identity table managed by Supabase Auth. Contains email, password hash, session identities, and `raw_user_meta_data` JSONB.
- `public.profiles`: Contains `id uuid references auth.users(id)` and `username citext unique not null`. Populated on signup via `public.handle_new_user()`.
- Neither `public.profiles` nor any other table defines candidate or employer-specific fields (e.g. `role`, `company_name`, `verification_status`).

---

## 2. Zero-Migration Interim Strategy (Active in Phase 02)
To keep the application functional immediately and maintain 100% backward-compatibility with existing ToolOut users:
- **Role Storage in Supabase Auth Metadata**: When a user registers as a Candidate or Employer on ToolOut Jobs, their role is saved in `auth.users.raw_user_meta_data`:
  ```json
  {
    "username": "alex_morgan",
    "full_name": "Alex Morgan",
    "role": "candidate",
    "company_name": null
  }
  ```
- **Username Guarantee**: Because `public.profiles` enforces `username citext unique not null`, the registration actions always supply a valid sanitized username (or derive one from email) so the existing `on_auth_user_created` trigger succeeds cleanly.
- **Server-Side Role Resolution**:
  1. Checks `user.app_metadata.role` or `user.user_metadata.role`.
  2. Queries additive domain tables (`candidate_profiles` / `employer_profiles`) if present.
  3. Defaults to `candidate` if unassigned.

---

## 3. Proposed Additive Migration (`20261027_roles_and_profiles.sql`)
When approved for execution via Supabase SQL Editor:
1. **`public.candidate_profiles`**:
   - Primary key `user_id uuid references auth.users(id) on delete cascade`
   - Fields: `full_name`, `headline`, `phone`, `city`, `country`, `experience_years`, `skills`, `bio`
   - RLS Policies: Owner-only `SELECT`, `INSERT`, `UPDATE` (`auth.uid() = user_id`)
2. **`public.employer_profiles`**:
   - Primary key `user_id uuid references auth.users(id) on delete cascade`
   - Fields: `company_name`, `company_website`, `company_size`, `industry`, `full_name`, `job_title`, `verification_status`
   - RLS Policies: Owner-only `SELECT`, `INSERT`, `UPDATE` (`auth.uid() = user_id`)

### Risk Analysis
- **Breaking changes**: None. Existing tables are untouched.
- **Data loss risk**: None. Additive only.
- **Security**: Strict RLS enforced; anonymous users cannot read profile data.
