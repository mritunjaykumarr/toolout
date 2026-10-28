# System Architecture — Proposed

## Mandatory Backend Invariant
> **CRITICAL ARCHITECTURAL INVARIANT:** ToolOut Jobs MUST reuse the existing ToolOut Supabase project, credentials, authentication identities, and compatible backend services. A separate frontend deployment does not authorize creating a separate backend or database.

## Recommended starting architecture
Begin with a **modular monolith** unless repository scale or measured load justifies separate services. This reduces operational complexity while preserving clear domain boundaries.

- Web app: Next.js App Router + TypeScript.
- Domain modules: auth, candidate, companies, jobs, applications, resumes, moderation, notifications, search, audit.
- Database: PostgreSQL with Prisma migrations.
- Authentication: managed provider (select and document one).
- Resume storage: private object bucket; signed upload/download flow.
- Email: transactional provider selected after environment/region review.
- Hosting: Vercel for web/API runtime where supported; Cloudflare DNS; object storage such as R2 if selected.
- Monitoring: error reporting, structured logs, uptime checks and alerting.

## High-level request flow
Browser -> Next.js route/server action -> schema validation -> authentication -> authorization -> domain service -> database/storage/provider -> response.
Never rely on client-side role flags for authorization.

## Domain boundaries
- Identity: user identity and session only.
- Candidate: candidate profile, preferences and privacy settings.
- Company: company records, memberships and verification.
- Job: listing lifecycle, source attribution, expiry and search fields.
- Application: candidate/job relationship, selected resume snapshot and state history.
- Resume: metadata, private storage keys, validation and access policy.
- Moderation: reports, decisions, review queue and audit events.
- Notifications: event-driven messages, preferences, retry and delivery status.
- AI (later phase): authorized inputs, consent, provider adapter, output validation, cost limits and disclaimers.

## Reliability
- Database transactions for application submission and state transitions.
- Idempotency key or unique constraints to protect retries.
- Background jobs for email, file scanning and expensive AI work if required.
- Retry transient provider errors with bounded backoff; never retry unsafe operations blindly.
- Use migrations, backup verification, health checks and rollback instructions.

## Security boundaries
- Public data: published jobs and approved company profiles.
- Candidate-private data: resume, contact information, applications and preferences.
- Employer-scoped data: applicants for that employer's jobs only.
- Admin-only data: moderation evidence and sensitive audit data.
- All storage objects private by default.

## Deployment topology
- `jobs.toolout.online` -> Vercel project assigned to the job portal.
- Cloudflare authoritative DNS record follows the target provided by Vercel.
- Use the Vercel domain verification instructions; do not invent DNS targets.
- Preview and production environments must be separate.
- Do not route the root `toolout.online` or `app.toolout.online` to this project unless explicitly intended.

## Architecture evolution triggers
Consider extracting a service only when measured traffic, independent scaling, team ownership, or reliability needs justify the added operational cost.
