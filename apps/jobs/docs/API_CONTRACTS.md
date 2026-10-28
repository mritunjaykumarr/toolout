# API Contracts — Initial Outline

Use consistent response envelopes, typed schemas, pagination, correlation IDs and structured errors. Exact route style should follow the existing project.

## Conventions
- Validate all input server-side.
- Authenticate and authorize every private operation.
- Use HTTP status codes correctly.
- Do not return stack traces or provider secrets.
- Add rate limits to auth, search, uploads, applications, reports and AI endpoints.
- Use idempotency for application creation and other retry-sensitive writes.

## Candidate endpoints (illustrative)
- `GET /api/jobs` — public search, filters, sorting, pagination.
- `GET /api/jobs/:jobId` — published job details only.
- `POST /api/candidate/profile` — create/update own profile.
- `GET /api/candidate/profile` — own profile.
- `POST /api/resumes/upload-intent` — authorized upload flow; validate size/type.
- `POST /api/resumes/:resumeId/complete` — verify upload metadata and scan status.
- `DELETE /api/resumes/:resumeId` — delete own resume according to retention rules.
- `POST /api/jobs/:jobId/save` — save job.
- `DELETE /api/jobs/:jobId/save` — unsave job.
- `POST /api/jobs/:jobId/applications` — submit internal application idempotently.
- `GET /api/candidate/applications` — own applications only.
- `POST /api/jobs/:jobId/report` — report a suspicious/incorrect listing.

## Employer endpoints (illustrative)
- `POST /api/companies` — create company profile.
- `POST /api/companies/:companyId/verification` — submit verification.
- `POST /api/companies/:companyId/jobs` — create job with membership authorization.
- `PATCH /api/companies/:companyId/jobs/:jobId` — edit own company's job.
- `GET /api/companies/:companyId/applicants` — authorized applicants only.
- `PATCH /api/applications/:applicationId/status` — permitted state transition, audit event, notification event.

## Admin endpoints (illustrative)
- `GET /api/admin/reports`
- `PATCH /api/admin/reports/:reportId`
- `PATCH /api/admin/jobs/:jobId/moderation`
- `PATCH /api/admin/companies/:companyId/verification`

## Application submission transaction
1. Authenticate candidate.
2. Validate job is published/open and accepts applications.
3. Validate candidate profile and resume access.
4. Check idempotency key and duplicate policy.
5. Create application and status-history record in one transaction.
6. Enqueue notification after commit using a durable event/outbox pattern if available.
7. Return application ID and truthful `submitted` state.

These routes are design examples, not claims about existing code. Finalize schemas and API contracts before implementation.
