# Phase 05 — One-Click Internal Applications

## Goal
Make applying to an internal ToolOut Jobs listing fast, safe, idempotent and traceable.

## Scope
- Apply CTA on eligible internal jobs.
- Candidate profile/resume readiness checks and resume selection.
- Review/consent step if job-specific questions or profile sharing require it.
- Server-side job status, candidate, resume ownership and duplicate validation.
- Transactional application create plus initial status history.
- Idempotency handling for double-clicks, retries and network timeouts.
- Candidate application list/detail and truthful status timeline.
- Employer notification event after commit.
- Clear external-job CTA that redirects and records a click only, if external links exist.

## Acceptance criteria
- Successful internal application returns an application ID only after durable commit.
- Double-click/retry does not create duplicate records.
- Candidate can see only their own applications.
- Employer can see applications only for their company's jobs.
- Closed jobs reject new applications.
- External redirect is never labelled as submitted.
- Failure states explain next steps without exposing internal errors.
