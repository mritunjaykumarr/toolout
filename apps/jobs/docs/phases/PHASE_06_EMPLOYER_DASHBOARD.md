# Phase 06 — Employer Dashboard

## Goal
Let approved employers manage jobs and applicants safely.

## Scope
- Employer onboarding and company profile.
- Company membership and role permissions.
- Verification workflow integration or an explicit manual verification queue.
- Create/edit/pause/close job listings with preview.
- Applicant list with pagination, filters and status.
- Applicant detail, permitted resume access and application snapshot.
- Status transitions with audit history.
- Bulk actions only with explicit safeguards and rate limits.
- Email events for relevant status changes, respecting notification preferences.

## Acceptance criteria
- Employer only manages companies where membership permits it.
- Employer cannot enumerate or download another company's applicants.
- Unverified employer publishing rules are enforced server-side.
- Job edits and application status changes are audited.
- Resume access is authorized and time-limited.
- Applicant list is responsive and usable with keyboard navigation.
