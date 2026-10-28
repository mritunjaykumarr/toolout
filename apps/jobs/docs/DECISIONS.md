# Architecture and Product Decisions (ADR Log)

Record approved decisions. Do not overwrite history; add a new entry when a decision changes.

## Decision template
### ADR-XXX: Short title
- **Status:** Proposed / Accepted / Superseded
- **Date:**
- **Context:**
- **Decision:**
- **Alternatives considered:**
- **Consequences / trade-offs:**
- **Migration / rollback:**

## Accepted decisions
### ADR-001: Next.js App Router standalone directory for ToolOut Jobs
- **Status:** Accepted
- **Date:** 2026-10-26
- **Context:** ToolOut Jobs is deployed to subdomain `https://jobs.toolout.online/`, separate from the main tools suite at `toolout.online`.
- **Decision:** Scaffold an independent Next.js 16 App Router application within `jobs_toolout/` so it can be deployed as an independent Vercel project with Root Directory `jobs_toolout` while keeping the main website unaffected.
- **Alternatives considered:** Monorepo with Turborepo, or subpath routing inside `toolout/src/app/jobs/`.
- **Consequences / trade-offs:** Independent build and deployment lifecycles, clear blast radius isolation, and clean version pinning.

### ADR-002: Reusing existing ToolOut Supabase project
- **Status:** Accepted
- **Date:** 2026-10-26
- **Context:** The main ToolOut project already has an active Supabase project configured with user profiles and authentication.
- **Decision:** Re-use the existing ToolOut Supabase project URL and publishable key via `@supabase/ssr` singletons (`client.ts`, `server.ts`, `admin.ts`). Do NOT create a new Supabase project or execute any migrations or schema changes during Phase 01.
- **Alternatives considered:** Creating a separate Supabase project.
- **Consequences / trade-offs:** Single unified user identity across ToolOut ecosystem; requires zero new infrastructure cost; strict discipline needed to avoid interfering with existing tables.

## Open decisions
### ADR-003: Database schema for jobs domain
- Status: Proposed (Target Phase 02/04)
- Candidate/job/application schema will be isolated under non-conflicting table names or namespaces in Supabase.

### ADR-004: Resume storage
- Status: Proposed
- Private object storage with short-lived signed URLs. Confirm scanning, retention and deletion behaviour.

### ADR-005: Job source policy
- Status: Proposed
- Prioritize direct employer postings and authorized feeds. Do not scrape or copy third-party portal listings without permission.

### ADR-006: Application uniqueness
- Status: Proposed
- One application per candidate/job for MVP, protected by a database constraint; decide reapplication rules before implementation.

### ADR-007: AI data processing
- Status: Proposed
- AI features are opt-in/transparent where appropriate, minimize submitted data, and require evaluation and cost controls.
