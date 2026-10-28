# Antigravity Token and Context Efficiency

## Goal
Reduce repeated context by maintaining a small stable instruction file and concise progress state. Do not omit necessary security or requirements context merely to save tokens.

## Standard start-of-task prompt
"Read `GEMINI.md`, `docs/PROJECT_STATUS.md`, and only the relevant sections of `docs/PROJECT_BRAIN.md` plus the active phase document. Inspect the existing implementation. Do not read all docs unless a dependency requires it. Implement only the active phase scope and report evidence."

## Context-loading policy
- Always read: `GEMINI.md`, `docs/PROJECT_STATUS.md`.
- Read per task: active phase file and only relevant architecture/API/security/design sections.
- Read `docs/DECISIONS.md` when a choice or affected existing decision matters.
- Avoid re-reading completed phase files unless fixing a regression.
- Do not paste whole files into chat if a path/reference will work.
- Use targeted searches and line ranges rather than dumping large files.
- Summarize findings in a few bullets and preserve durable findings in docs.

## End-of-task update
Ask Antigravity to update:
1. `docs/PROJECT_STATUS.md` with current phase, verified facts, tests and blockers.
2. `docs/CHANGELOG.md` with meaningful user-visible/engineering changes.
3. `docs/DECISIONS.md` only for actual decisions.
4. The active phase checklist with evidence; do not mark unverified items complete.

## Context handoff prompt
"Continue ToolOut Jobs from the repository. Read `GEMINI.md` and `docs/PROJECT_STATUS.md`, then inspect only the files relevant to the current phase. Summarize verified state, next smallest task, risks and tests before editing. Do not assume prior chat context."

## Token-saving anti-patterns
- Asking the model to re-plan the whole project every session.
- Reading every document for a small CSS or bug fix.
- Reprinting long logs when a relevant excerpt is enough.
- Duplicating the same requirements in every prompt.
- Creating many overlapping `brain.md` files with conflicting rules.
- Marking a phase complete without tests.
- Removing security checks to reduce implementation complexity.

## Compact task request template
"Phase: [number]. Task: [one concrete outcome]. Read `GEMINI.md`, `docs/PROJECT_STATUS.md`, and `docs/phases/PHASE_XX_*.md`; inspect related code. Implement within scope, run relevant checks, update status/changelog, and report exact evidence plus blockers. Do not start the next phase."
