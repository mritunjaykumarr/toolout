# Antigravity Project Instructions — ToolOut Jobs

## Mandatory Backend Invariant
> **CRITICAL RULE:** ToolOut Jobs MUST reuse the existing ToolOut Supabase project, credentials, authentication identities, and compatible backend services. A separate frontend deployment does not authorize creating a separate backend or database. This requirement applies across all current and future phases.

## Mission
Build and maintain ToolOut Jobs at `https://jobs.toolout.online/`, a secure, accessible job portal for candidates and employers. Product inspiration may include familiar job-board workflows, but do not copy proprietary branding, text, assets, or exact UI.

## Mandatory context workflow (save tokens)
At the start of each task:
1. Read this file.
2. Read `docs/PROJECT_STATUS.md`.
3. Read only the relevant section of `docs/PROJECT_BRAIN.md` and the active phase file in `docs/phases/`.
4. Read `docs/DECISIONS.md` only when making a decision or touching an affected area.
5. Inspect the actual repository files before assuming a framework, database, auth provider, or feature exists.

Do **not** reread every Markdown file on every task. Do not paste the whole documentation into prompts. Use targeted file reads and concise summaries.

## Execution rules
- Implement only the active phase and its explicitly approved dependencies. Do not silently expand scope.
- First report a brief plan and identify files likely to change. Then implement.
- Prefer small, reviewable changes over broad rewrites. Preserve existing working code and conventions.
- Never claim a task, test, deployment, migration, or feature succeeded unless verified.
- Run relevant lint, typecheck, unit/integration tests, and production build when available. Report exact commands and outcomes.
- If a required credential, provider decision, or product rule is missing, do not invent it. Use a safe placeholder and document the blocker.
- Keep secrets out of source control, logs, screenshots, documentation, and client-side bundles.
- Update `docs/PROJECT_STATUS.md`, `docs/CHANGELOG.md`, and `docs/DECISIONS.md` when applicable.
- Mark checklist items `[x]` only when there is evidence. Use `[ ]` for incomplete and `[blocked]` for a real blocker.

## Engineering guardrails
- TypeScript strictness where supported; validate all untrusted input server-side.
- Enforce authorization server-side on every protected operation; hiding a button is not authorization.
- Use database constraints and transactions for critical writes.
- Add pagination, rate limits, error handling, observability, and accessible states to production-facing flows.
- Treat resumes and candidate data as private. Apply least-privilege access and short-lived signed URLs where appropriate.
- Do not scrape job boards or automate external applications in ways that violate terms, bypass access controls, or mislead users.
- External applications must be clearly labelled and only use official/authorized feeds, APIs, or employer-provided links. Do not claim an external application was submitted unless confirmed by the destination.
- Avoid collecting unnecessary sensitive data. Obtain clear consent for profile visibility, communications, and AI processing where relevant.
- Do not expose private candidate data to employers before the candidate's action or applicable permission.
- Never store plaintext passwords if managed authentication is available.

## Definition of done for each phase
1. Phase acceptance criteria met.
2. Tests and checks run; results recorded.
3. Security/privacy implications reviewed.
4. Responsive and accessible UI checked where relevant.
5. Documentation and project status updated.
6. Known gaps, migrations, rollback, and deployment notes recorded.
7. No unsupported claim of production readiness.

## Default response format
- Scope
- Files inspected/changed
- Implementation summary
- Tests run and actual results
- Risks/blockers
- Documentation updated
- Next phase recommendation

## Source of truth order
1. Actual repository state and verified runtime behaviour
2. Approved decisions in `docs/DECISIONS.md`
3. `docs/PROJECT_BRAIN.md` and `docs/PRD.md`
4. Active phase file
5. Other documentation
If documents conflict, stop and record the conflict instead of guessing.
