# Product Requirements Document — ToolOut Jobs

## 1. Objective
Launch a trustworthy, production-capable job portal at `jobs.toolout.online` for candidates and employers, with reliable internal one-click applications.

## 2. User stories and requirements

### Public discovery
- A visitor can search by title, skill, company, location, employment type, experience range, salary range and remote/hybrid/on-site mode.
- Results are paginated and can be sorted by relevance, date and other approved criteria.
- Each listing shows company, role, location, type, salary only when supplied, posting date, source and status.
- Expired, closed, duplicate and suspicious listings are handled according to moderation rules.
- Search filters are shareable through URL query parameters.

### Candidate account
- Candidate can sign up/sign in, verify email where supported, and recover access through the identity provider.
- Candidate can edit profile, education, skills, experience, links and job preferences.
- Candidate can upload, replace, select and delete a resume with clear file rules.
- Candidate controls profile discoverability and consent for recruiter visibility.
- Candidate can save/unsave jobs and manage notifications.

### Application
- Candidate can apply to an eligible internal job using a selected resume and profile.
- System validates required fields server-side and prevents duplicate applications according to documented policy.
- Application submission is idempotent under retries.
- Candidate sees confirmation only after durable database commit.
- Candidate can view application history and truthful status updates.
- External jobs are labelled; a redirect is not reported as an application submission.

### Employer
- Employer can create a company profile and submit verification information.
- Verification status and limitations are visible.
- Authorized employer users can create, edit, pause, close and renew job listings.
- Employer can review applicants for jobs owned by their company only.
- Employer can update status with an audit record and optionally send notifications.
- Employer cannot access other companies' candidate data.

### Administration and moderation
- Admin can review employer verification, job reports, suspicious postings and user abuse.
- Privileged actions are audited with actor, timestamp, target and reason.
- Admin access requires strong authentication and least privilege.
- Moderation actions can be reversed where appropriate and are logged.

### Platform quality
- Responsive layouts for mobile, tablet and desktop.
- Accessible keyboard navigation, labels, focus states, contrast and form errors.
- Secure upload validation, private storage, rate limiting, structured logs and monitoring.
- Useful empty, loading, error, offline and success states.
- Privacy notice, terms, cookie/analytics disclosure as applicable, and contact/report channels.

## 3. Application state model
Suggested internal states: `submitted`, `viewed`, `shortlisted`, `interview`, `offer`, `rejected`, `withdrawn`.
- State transitions must be validated server-side.
- Store status history, actor, timestamp and optional reason.
- Never let a candidate or unrelated employer arbitrarily change a status.
- Do not imply that `submitted` means the employer has viewed it.

## 4. Non-functional targets (initial targets; validate after measurement)
- Mobile-first and responsive.
- Core public pages should be server-rendered or statically rendered where appropriate.
- Establish performance budgets and measure Core Web Vitals before launch.
- Paginate large result sets and index common search/filter fields.
- Backups and restore procedures tested before production launch.
- Security and privacy review before real candidate data is accepted.

## 5. Acceptance criteria
A release is acceptable only when:
- All phase-specific criteria pass.
- Authentication and role authorization tests pass.
- Cross-company and cross-candidate access tests prove isolation.
- Duplicate application retries do not create duplicate records.
- Resume URLs are private and time-limited where appropriate.
- Job reporting and admin moderation work end-to-end.
- Production build, migrations, monitoring, and rollback are documented.
- Legal/privacy content has been reviewed for the operating jurisdiction.

## 6. Open product decisions
Record decisions in `DECISIONS.md`: launch geography, supported job sources, salary display/currency, employer verification method, retention/deletion policy, email provider, auth provider, analytics, billing scope and AI vendor.
