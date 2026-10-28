# Phase 03 — Candidate Profile and Resumes

## Goal
Allow candidates to build a useful profile and safely manage resume files.

## Scope
- Profile: headline, summary, skills, education, work history, location, experience and job preferences.
- Resume upload, list, select default, replace and delete.
- Private storage, file-size limits, allowlisted formats, safe object keys and metadata validation.
- Malware scanning or documented interim controls before recruiter access.
- Consent and discoverability settings.
- Profile completeness guidance without blocking unnecessarily.
- Resume access audit where appropriate.

## Acceptance criteria
- Candidate can CRUD only their own profile and resumes.
- Invalid, oversized and unsupported files are rejected.
- Resume objects are not publicly accessible.
- Authorized download URLs expire and are checked before issue.
- Deletion and retention behaviour is documented and tested.
- Mobile profile forms are accessible and recover gracefully from errors.
