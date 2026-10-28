# Mandatory Backend Reuse: Existing ToolOut Supabase Infrastructure

> **CORE ARCHITECTURAL INVARIANT**  
> **ToolOut Jobs MUST reuse the existing ToolOut Supabase project, credentials, authentication identities, and compatible backend services. A separate frontend deployment does not authorize creating a separate backend or database.**  
> This requirement applies to every future development phase and strictly overrides any suggestion to create a separate Supabase project.

---

## 1. Single Backend & Unified Infrastructure

ToolOut Jobs (`jobs.toolout.online`) is a specialized application within the unified ToolOut ecosystem. It is NOT an isolated service and does NOT operate its own database.

### Mandatory Shared Assets
- **Supabase Project URL & Anon/Publishable Key**: Reuses the exact project parameters configured in `toolout/`.
- **Authentication & User Identities (`auth.users`)**: All user accounts, email confirmations, password resets, and session tokens are issued and validated by the shared Supabase Auth instance. A candidate or employer registered on ToolOut can sign in seamlessly.
- **Profiles (`public.profiles`)**: Built on the existing `id uuid primary key references auth.users(id)` and `citext username` table initialized by the shared `on_auth_user_created` trigger.
- **Preferences (`public.user_preferences`)**: Shared user preference records.
- **Feedback & Messages (`public.contact_messages`)**: General support and contact channel.
- **Storage Infrastructure**: Shared bucket architecture with strict private access policies for sensitive assets (such as candidate resumes).
- **Security & Authorization**: Row Level Security (RLS) policies enforcing identity isolation (`auth.uid() = id`).

---

## 2. Verified Implementation Alignment

The client implementations in `jobs_toolout/src/lib/supabase/` directly mirror the patterns in `toolout/src/lib/supabase/`:

| Module | Purpose | Security Guardrail |
|---|---|---|
| `client.ts` | Browser-side Supabase client singleton using `createBrowserClient` from `@supabase/ssr` | Uses `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` only. Safe to ship to client browsers. |
| `server.ts` | Server-side Supabase client for Server Components, Actions, and Route Handlers using `createServerClient` | Reads cookies via `await cookies()` (Next.js App Router). Swallows read-only cookie errors in Server Component renders safely. |
| `admin.ts` | Server-only privileged client using `createClient` from `@supabase/supabase-js` | Requires non-public `SUPABASE_SERVICE_ROLE_KEY`. Must NEVER be imported into Client Components. |

---

## 3. Environment Variable Conventions

The environment variable names match the parent `toolout/` application exactly:

```env
# Reused from ToolOut Supabase project (Public, safe for browser)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key

# Canonical Application Origin
NEXT_PUBLIC_APP_URL=https://jobs.toolout.online

# Server-only Privileged Key (Only if needed on trusted server code, NEVER prefix with NEXT_PUBLIC_)
# SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

---

## 4. Shared User Identity vs. Job-Domain Separation

Reusing the existing Supabase database does **not** mean cluttering existing tables:
1. **Never alter existing tables**: `public.profiles`, `public.user_preferences`, and `public.contact_messages` must not be deleted, renamed, or modified without approval.
2. **Additive Job-Domain Extensions**:
   - `candidate_profiles`: Linked 1:1 via `user_id uuid references auth.users(id)` (headline, resume, experience, privacy consent).
   - `employer_profiles`: Linked via `user_id uuid references auth.users(id)` or organizational mapping.
   - `jobs`: Vacancy listings created by verified employers.
   - `job_applications`: Transactional junction between candidate and job with idempotency keys.
   - `saved_jobs`: Candidate saved bookmarks.
3. **Additive SQL Migrations**: Any schema additions in later phases must be purely additive, idempotent, fully RLS-protected, and reviewed before execution.

---

## 5. Authorization & RLS Isolation

- Candidates can only SELECT / UPDATE their own candidate records (`auth.uid() = candidate_profiles.user_id`).
- Employers can only manage listings and view applications submitted specifically to their company's jobs.
- Zero client-side role trust; all authorization is checked on the server and enforced via Postgres RLS policies.
- Public visitors can only query published, non-expired, non-moderated jobs.

---

## 6. Deployment Topology

- **Vercel Frontend**: Deployed as an independent project with Root Directory `jobs_toolout`.
- **Target Domain**: `https://jobs.toolout.online/`.
- **Shared Connection**: The Vercel project environment variables are populated with the exact same Supabase URL and publishable key as `toolout.online`.
- **Zero DNS/Deployment Interference**: No alterations to `toolout.online` production deployments, routes, or Cloudflare DNS records.
