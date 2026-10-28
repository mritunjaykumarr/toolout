# Roadmap — Phase Gates

Work in order. Do not skip acceptance gates. Each phase file contains implementation scope and completion criteria.

| Phase | Name | Exit gate |
|---|---|---|
| 00 | Repository audit and decisions | Existing code and unknowns documented |
| 01 | Foundation and design system | App shell, quality tooling, responsive foundation |
| 02 | Authentication and roles | Verified identity and server-enforced access |
| 03 | Candidate profile and resumes | Private resume lifecycle works securely |
| 04 | Jobs, companies and search | Published job lifecycle and searchable listings |
| 05 | One-click internal applications | Transactional, idempotent applications |
| 06 | Employer dashboard | Company-scoped hiring workflow |
| 07 | Admin, moderation and trust | Reports, verification, audit and abuse controls |
| 08 | Notifications and production hardening | Reliable email, observability, recovery and release gate |
| 09 | AI matching and career tools | Consent-aware, evaluated AI features |
| 10 | Authorized external feeds and apply links | Source attribution and truthful external flow |
| 11 | Monetization and growth (optional) | Approved business model, billing and analytics |

## Dependency rules
- Phase 00 must precede feature implementation.
- Phases 02–05 establish the core application workflow.
- Phase 06 depends on jobs and applications.
- Phase 07 can begin with basic reporting earlier, but full moderation must cover jobs and employers.
- AI and external integrations follow a stable MVP; do not block the internal job application launch on them.
- Billing is optional and requires an explicit product decision.

## Phase completion protocol
1. Read active phase file and relevant design/security/API docs.
2. Make a small implementation plan.
3. Implement only scoped work.
4. Run checks and tests; capture evidence.
5. Update status, changelog, decisions and phase checklist.
6. List unresolved issues and explicitly request approval to begin the next phase.
