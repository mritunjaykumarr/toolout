# Initial Data Model — Logical Schema

This is a logical proposal. Review against the chosen auth provider and ORM before migration.

## Core entities
- `User`: id, auth-provider subject, email, display name, account status, created/updated timestamps.
- `CandidateProfile`: user id, headline, summary, phone (optional), city, country, experience years, visibility setting, preferences JSON or normalized preferences.
- `Education`: candidate id, institution, qualification, field, start/end dates, description.
- `Experience`: candidate id, employer, title, location, start/end dates, description, currently-employed flag.
- `Skill`: normalized skill id and name.
- `CandidateSkill`: candidate id, skill id, proficiency optional.
- `Resume`: candidate id, private storage key, original filename, MIME type, size, checksum, scan status, created/deleted timestamps, active flag.
- `Company`: id, legal/display name, website, description, logo key, location, verification status, created/updated timestamps.
- `CompanyMembership`: company id, user id, role, status; unique company/user.
- `Job`: company id, title, slug, description, requirements, location, work mode, employment type, experience range, salary range/currency when provided, status, source type, source URL/reference, posted/expiry dates, created/updated timestamps.
- `JobSkill`: job id and skill id.
- `SavedJob`: candidate id, job id, created timestamp; unique candidate/job.
- `Application`: candidate id, job id, selected resume id, submitted profile/resume snapshot where justified, status, submitted timestamp, updated timestamp, idempotency key; unique candidate/job unless product explicitly supports reapplication.
- `ApplicationStatusHistory`: application id, previous/new status, actor id, reason, created timestamp.
- `JobReport`: job id, reporter id, category, description, status, moderator id, resolution notes, timestamps.
- `EmployerVerification`: company id, submitted evidence reference, status, reviewer, decision reason, timestamps; store sensitive evidence with restricted access and retention.
- `NotificationPreference`: user id, channel, category, enabled.
- `NotificationDelivery`: user id, event type, provider id, status, attempt count, timestamps.
- `AuditEvent`: actor, action, target type/id, reason, request/correlation id, timestamp; avoid storing secrets or excessive personal data.

## Constraints and indexes
- Unique normalized email where appropriate to auth model.
- Unique company membership.
- Unique saved job per candidate/job.
- Unique application per candidate/job for MVP.
- Index published jobs by status, posted/expiry date, location, work mode and common search fields.
- Index applications by job/status and candidate/submitted date.
- Foreign keys and delete behavior must be explicit.
- Use transactions for application submission and moderation/status changes.

## Data lifecycle
- Define retention and account deletion behaviour before launch.
- Avoid hard-deleting records needed for legal/audit obligations without policy review.
- Resume deletion should remove or schedule removal of stored objects and invalidate access.
- Add migrations incrementally; never edit an already-applied production migration.
