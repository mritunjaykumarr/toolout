# Phase 08 — Notifications and Production Hardening

## Goal
Prepare the core portal for a controlled production release.

## Scope
- Transactional email for verification, application confirmation, employer new-application alerts and permitted status updates.
- Notification preferences, delivery records, retries and bounce/error handling.
- Structured server logs, request IDs, error reporting and health checks.
- Rate limits and abuse monitoring.
- Database backup schedule and a tested restore procedure.
- CI checks, preview smoke tests, migration release procedure and rollback plan.
- Security, accessibility, privacy and performance review.
- Production domain and SSL verification.

## Acceptance criteria
- Email events are not sent before the underlying transaction succeeds.
- Provider failure does not corrupt application data.
- Logs do not contain secrets, resume contents or sensitive signed URLs.
- Backups and restore are tested.
- Signup, search, apply, employer review, moderation and resume access pass production smoke tests.
- Launch checklist is signed off; unresolved risks are documented.
