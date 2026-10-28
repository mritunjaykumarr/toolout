# Phase 10 — Authorized External Job Sources

## Goal
Expand listings through legitimate sources without misleading candidates or violating access restrictions.

## Scope
- Use official APIs, partner feeds, employer-provided feeds or sources with documented permission.
- Store source, external job ID, canonical URL, fetched time, source attribution and expiry.
- Deduplicate using stable source IDs and cautious normalized matching.
- Respect rate limits, terms, attribution and removal/update requirements.
- Display external jobs with a clear **Apply on employer site** CTA unless an authorized integration confirms submission.
- Track outbound clicks separately from successful applications.
- Handle stale, removed, expired and broken links.

## Acceptance criteria
- Every imported job has a documented authorized source.
- No unauthorized scraping, CAPTCHA bypass, login automation or access-control evasion.
- Candidate is not told an external application was submitted without confirmation.
- Expiry and source removal policies work.
- Import failures are observable and do not flood duplicate jobs.
