# QA and Testing Strategy

## Test layers
- Unit: validation, permissions, state transitions, matching logic and utility functions.
- Integration: database transactions, auth boundaries, storage access, notification events.
- End-to-end: sign-up, profile, resume, search, save job, apply, employer review, moderation.
- Security: authorization bypass, IDOR, upload abuse, open redirect, rate limits, CSRF as applicable.
- Accessibility: automated checks plus keyboard and screen-reader-oriented manual review.
- Visual: responsive screenshots at representative mobile/tablet/desktop sizes.
- Operations: health checks, logs, backup restore, rollback and alert tests.

## Critical scenarios
- Candidate A cannot view Candidate B's private profile, resume or applications.
- Employer A cannot access Employer B's applicants or unpublished jobs.
- Unverified employers cannot publish if policy requires verification.
- Closed/expired jobs reject applications.
- Repeated submission/retry cannot create duplicate applications.
- External redirects never become false `submitted` records.
- Resume URLs expire and cannot be used by unauthorized users.
- Invalid or oversized uploads are rejected; dangerous content is not served.
- Admin actions require admin role and create audit records.
- Deleted account/resume follows the documented retention policy.
- Search handles no results, special characters, pagination and invalid filters safely.

## Release evidence
For each phase record:
- Exact command executed
- Exit code/result
- Test count and failures
- Manual checks performed
- Known gaps
- Deployment environment checked
