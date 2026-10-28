# Phase 09 — AI Matching and Career Tools (After MVP)

## Goal
Offer useful AI assistance with privacy, evaluation and cost controls.

## Scope
- Candidate opt-in and notice for AI processing.
- Match jobs to profile/resume using transparent criteria and explainable factors.
- Show skill overlap and missing skills without presenting scores as guarantees.
- Optional resume feedback and interview preparation.
- Provider adapter so vendor can change without rewriting domain logic.
- Validate and sanitize AI outputs; defend against prompt injection from job descriptions/resumes.
- Rate limits, quotas, timeouts, fallback behaviour and cost tracking.
- Evaluation set for relevance, bias and consistency; human control remains.

## Acceptance criteria
- User understands what data is processed and why.
- Sensitive fields are minimized or redacted before external processing.
- AI output is labelled as assistive, not a hiring guarantee.
- Prompt-injection text in a resume/job description is treated as untrusted content.
- Cost and abuse limits are enforced server-side.
- Quality and privacy review is documented before public release.
