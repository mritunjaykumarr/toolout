# Security, Privacy and Abuse Prevention

## Mandatory Backend Invariant
> **CRITICAL ARCHITECTURAL INVARIANT:** ToolOut Jobs MUST reuse the existing ToolOut Supabase project, credentials, authentication identities, and compatible backend services. A separate frontend deployment does not authorize creating a separate backend or database.

## Authentication and authorization
- Use a maintained identity provider; never implement custom password storage casually.
- Verify sessions server-side and protect sensitive actions against CSRF where applicable.
- Enforce ownership and role checks in server code and database access patterns.
- Test horizontal privilege escalation across candidates, companies and applications.
- Require strong MFA for administrators where supported.
- Protect admin routes and audit every privileged action.

## Resume/file security
- Private buckets only; no public permanent resume URLs.
- Allowlist PDF/DOCX as approved; validate extension, MIME and file signature.
- Limit file size and rate of uploads; generate safe storage keys, not user-supplied paths.
- Scan uploads for malware where feasible before recruiter access.
- Serve downloads through short-lived signed URLs after authorization.
- Avoid logging file contents, resume text, access tokens or signed URLs.
- Define retention and deletion policy.

## Job fraud and platform abuse
- Employer verification and risk-based moderation.
- Report-job workflow, spam throttling, duplicate detection and suspicious-link checks.
- Limit bulk posting and mass applicant exports.
- Audit job edits and employer status changes.
- Display source, posting date and expiry/verification status accurately.
- Never fabricate listings, company endorsements, salaries or application confirmations.

## AI privacy (later phase)
- Obtain clear notice/consent before sending candidate data to an external AI provider.
- Minimize and redact inputs; do not send contact details unless required and consented.
- Explain AI output limitations and do not make hiring decisions solely from an opaque score.
- Provide human review and avoid protected-characteristic inference.
- Enforce per-user and platform cost limits.

## General application security
- Server-side schema validation and output encoding.
- Parameterized database access through ORM.
- Rate limiting, bot controls and abuse monitoring.
- Secure headers, dependency updates, secret scanning and least privilege.
- CSRF protection for cookie-authenticated state-changing routes.
- Safe redirects; validate external URLs and prevent open redirects.
- No secrets in client bundles, repository, docs or logs.
- Review privacy notice, terms, consent, data subject requests, retention and breach process with qualified counsel for launch regions.

## Release gate
No production launch with unresolved critical/high security issues, publicly accessible resumes, cross-tenant data access, exposed secrets or untested account deletion.
