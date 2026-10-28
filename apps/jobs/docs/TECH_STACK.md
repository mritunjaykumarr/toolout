# Technology Stack — Proposal and Decision Checklist

## Proposed stack
- Next.js App Router + TypeScript (strict mode)
- React
- Tailwind CSS + shadcn/ui or the existing repository's equivalent component system
- PostgreSQL
- Prisma ORM and versioned migrations
- Managed authentication (choose one after checking existing project)
- Cloudflare R2 or another private object storage provider for resumes
- Zod or equivalent runtime schema validation
- Email provider for verification and notifications
- Vitest/Jest for unit tests; Playwright for end-to-end tests
- Vercel deployment; Cloudflare DNS
- Optional later: queue/worker, search engine, AI provider, billing provider

## Selection rules
1. Inspect existing repository before adding dependencies.
2. Prefer a single provider for each capability in the MVP.
3. Document cost, data region, privacy, limits, local development, export and lock-in.
4. Pin versions via package manager lockfile.
5. Avoid unnecessary services and premature microservices.
6. Never put provider secrets in `NEXT_PUBLIC_*` variables.

## Must decide before implementation
- [ ] Existing repo or new repo; current framework/version.
- [ ] Auth provider and allowed login methods.
- [ ] PostgreSQL hosting and connection pooling.
- [ ] Storage provider and malware scanning strategy.
- [ ] Email provider and sender domain setup.
- [ ] Error monitoring and uptime checks.
- [ ] AI provider and data-processing consent (later phase).
- [ ] Analytics and cookie/consent requirements.
- [ ] Supported country, time zone and currency.
