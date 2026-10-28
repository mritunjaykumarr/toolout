# Phase 00 — Repository Audit and Decisions

## Goal
Establish the actual codebase and provider configuration before implementation.

## Tasks
- [ ] Identify repository root, Git status, branch, package manager and lockfile.
- [ ] Inspect framework/version, routes, components, styling, lint/typecheck/test/build scripts.
- [ ] Identify existing auth, database, storage, email, analytics and monitoring integrations.
- [ ] Inspect current Vercel project mapping and existing Cloudflare DNS records without changing them.
- [ ] Identify existing reusable UI/components and any project-specific instructions.
- [ ] List security, build, dependency and runtime issues.
- [ ] Confirm product decisions in `DECISIONS.md`.
- [ ] Update `.env.example` only with placeholder names actually needed.
- [ ] Update `PROJECT_STATUS.md` with verified facts.

## Deliverables
- Repository audit summary in `PROJECT_STATUS.md`.
- Accepted ADRs for core stack and product choices.
- Initial risk/blocker list.

## Acceptance criteria
- No assumptions about current implementation remain undocumented.
- Build/test commands are known or their absence is recorded.
- Domain routing changes are not made without approval.
- No feature implementation starts until the baseline is understood.
