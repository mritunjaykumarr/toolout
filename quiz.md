# ToolOut Quiz Maker — Spec & Implementation Plan

> Living design/implementation doc. Source of truth for building the MCQ Quiz Maker inside the
> existing ToolOut app. Decisions captured 2026-09-28. Nothing here is built yet.

## 1. What it is
A Google-Forms-style MCQ quiz maker. A signed-in **creator** builds a quiz, publishes it, and
shares a link. A **participant** opens the link, answers, and submits; scoring is automatic and
server-side. The creator sees responses and per-question analytics.

This is ToolOut's **first stateful, multi-user tool** — every other tool is client-only or a thin
stateless proxy. Quiz content and participant responses are **stored server-side in Supabase**.

## 2. v1 scope (decided)
**IN**
- Single-answer MCQs (exactly one correct option per question)
- Timed quizzes (server-authoritative countdown + auto-submit)
- Public shareable link
- Automatic server-side scoring
- Creator dashboard (list / create / edit / publish / view responses)
- Results-visibility control per quiz: `immediate` | `after_close` | `never`
- Login required to attempt (see §4 — flagged for reconsideration)

**OUT (future)**
- Multiple-correct-answer MCQs
- CSV export of responses
- Question images / rich media
- Randomized question or option order
- Subscriptions / paid tiers
- AI-generated questions

## 3. Reuse map (already in the repo — do not rebuild)
- Supabase clients: `src/lib/supabase/{client,server,admin}.ts`
- Auth: username signup + email confirm + reset; `useAuth()` context; `/login`, `/account`
- RLS + `security definer` RPC pattern: `supabase/setup.sql` (`handle_new_user`, `username_available`)
- Session refresh: `proxy.ts` (Next 16 middleware rename)
- Design system: `redesign.css` tokens (`--brand` azure, `--page-*`), `safe-container` app-shell
- Tool registry + SEO layout: `src/lib/tools.ts` + `tools/<id>/layout.tsx`
- **Do NOT add shadcn/ui** — not used; would fork the design system.

## 4. Flagged decision — login to attempt
**Decided:** participants must sign in to attempt.
- Pro: one-attempt guaranteed by a DB unique index; real identities; no bot mitigation needed.
- Con: contradicts ToolOut's "free, private, no sign-up" positioning; will reduce completion.

**Recommended alternative:** a per-quiz `require_login` boolean.
- `true`  → `auth.uid()` identity, guaranteed one-attempt
- `false` → name-only entry, soft dedupe (cookie + optional unique email)

Same schema, one flag. **Resolve before building §7 submissions.**

## 5. Load-bearing constraints
- **Privacy:** stores data server-side — copy must be honest, no "stays in your browser". Add a
  line to `/privacy`. Do NOT use `ToolPageWrapper`'s default privacy note for the workspace.
- **AdSense/SEO:** public quiz pages are UGC → `noindex`, excluded from `sitemap.ts`, **no AdSlot**.
  Ads run only on the first-party `/tools/quiz-maker` landing.
- **Design:** ink + azure (de-AI); no glow, no fake metrics, no emoji; define colors under both
  `html.dark` and `html.light`. (`account-hero-glow` is a known open violation — don't copy it.)
- **Licensing/AI:** no bundled ML models here; N/A.

## 6. Routing
Creator (authed, app-shell like `/account` — **not** `ToolPageWrapper` for the workspace):
- `/tools/quiz-maker` — landing (SEO + AdSlot) + dashboard when logged in
- `/tools/quiz-maker/[quizId]/edit` — builder
- `/tools/quiz-maker/[quizId]/results` — responses + analytics

Public (short, shareable):
- `/q/[slug]` — attempt page; **noindex, no ads**; not logged in → `/login?next=/q/[slug]`

Server layout `tools/quiz-maker/layout.tsx` exports `metadata` + JSON-LD (`SoftwareApplication` +
`BreadcrumbList`), pattern from `tools/word-counter/layout.tsx`. `proxy.ts` already matches `/q`
and `/tools`; anonymous requests write no cookies.

## 7. Data model (5 new tables; `profiles` already exists)
All `timestamptz default now()`; ids `uuid default gen_random_uuid()` unless noted.

**quizzes** — `id` pk · `creator_id`→auth.users (cascade) · `slug` text unique (short nanoid) ·
`title` · `description` · `status` `'draft'|'published'|'closed'` (default draft) · `settings`
jsonb · `created_at` · `updated_at`
  `settings = { time_limit_seconds:int|null, results_visibility:'immediate'|'after_close'|'never',
  require_login:bool }`

**questions** — `id` pk · `quiz_id`→quizzes (cascade) · `prompt` · `marks` int default 1 ·
`position` int

**options** — `id` pk · `question_id`→questions (cascade) · `label` · `is_correct` bool default
false **(SECRET — never exposed to participants)** · `position` int

**submissions** — `id` pk · `quiz_id`→quizzes (cascade) · `user_id`→auth.users (cascade) ·
`status` `'in_progress'|'submitted'` · `started_at` · `deadline_at` (null if untimed) ·
`submitted_at` · `score` · `max_score` · **UNIQUE(quiz_id, user_id)** (one attempt)

**submission_answers** — `id` pk · `submission_id`→submissions (cascade) · `question_id` ·
`selected_option_id`→options (null = skipped) · `awarded_marks` int default 0 ·
UNIQUE(submission_id, question_id)

> Creator results show participant **username** (from `profiles`); `auth.users.email` is not
> RLS-exposed — showing email would require adding it to `profiles`.

## 8. RLS policies
Enable RLS on all 5 tables.
- **Creator (owner)** — mirrors `user_preferences` policies:
  - `quizzes`: select/insert/update/delete where `auth.uid() = creator_id`
  - `questions`/`options`: same, via subquery to the parent quiz's `creator_id`
  - `submissions`/`submission_answers`: creator may **SELECT** rows for quizzes they own
- **Participants:** NO direct table read policy for questions/options (secrecy). All participant
  reads/writes go through the security-definer RPCs (§9), which run as owner and return only
  sanitized shapes.

## 9. Security-definer RPCs (`grant execute ... to authenticated`)
Same style as `username_available()`: plpgsql/sql, `security definer`, `set search_path = public`.

- **`get_public_quiz(p_slug text) → jsonb`** — 404 unless `status='published'`. Returns
  `{ id, title, description, settings(sans secrets), questions:[{id,prompt,marks,position,
  options:[{id,label,position}]}] }`. **`is_correct` stripped.** Read-only.
- **`start_attempt(p_slug text) → jsonb`** — requires `auth.uid()`; quiz published. **Idempotent:**
  resume an existing `in_progress` submission (refresh can't reset the timer); if a `submitted`
  row exists → error `already_attempted`; else insert submission (`started_at=now()`,
  `deadline_at=now()+time_limit` or null). Returns `{ submission_id, deadline_at, questions }`.
- **`submit_quiz(p_submission_id uuid, p_answers jsonb) → jsonb`** — `p_answers` =
  `[{question_id, selected_option_id|null}]`. Verify submission is `auth.uid()`'s and
  `in_progress`. **Enforce `deadline_at` server-side.** Grade in-transaction reading
  `is_correct`; write `submission_answers`; set `score/max_score/status='submitted'`. Return
  score+breakdown **only if** `results_visibility='immediate'`, else `{status:'submitted'}`.
- **`get_my_result(p_submission_id uuid) → jsonb`** — owner only; returns result subject to
  visibility: `immediate`→always; `after_close`→only if quiz `closed`; `never`→nothing.

**Authoring** (create/edit/publish/close) uses the **browser client against RLS** — no RPC. The
service-role admin client stays quarantined in `login/actions.ts`.

## 10. Timed-quiz mechanics
- Timer is **server-authoritative** via `start_attempt`'s persisted `deadline_at`; the client
  countdown to that instant is display-only.
- **Auto-submit:** client calls `submit_quiz` at the deadline; `submit_quiz` re-checks
  `deadline_at`, so a late/tampered client gains no time.
- **Abandoned** (in_progress past deadline, never submitted): no score; finalize on next view or
  leave incomplete. Acceptable for v1.
- **Untimed:** `time_limit_seconds=null` → `deadline_at=null`, no countdown.

## 11. Results-visibility semantics
`settings.results_visibility`:
- `immediate` → participant sees score+breakdown right after submit
- `after_close` → participant sees result only once creator sets `status='closed'`
- `never` → participant never sees a score; creator-only
Creator always sees full responses on the results page.

## 12. Anti-abuse / one attempt
- Login required (or `require_login=true`): **UNIQUE(quiz_id, user_id)** guarantees one attempt;
  no Turnstile needed (`TurnstileGate` returns `null` anyway).
- If `require_login=false` is adopted: soft dedupe only — cookie/localStorage flag + optional
  partial UNIQUE on `(quiz_id, lower(email))` when email supplied. Document as best-effort.

## 13. Creator flows
- **Dashboard** (`/tools/quiz-maker`): list quizzes (status, response count, created); create new
  → draft → builder.
- **Builder** (`/[quizId]/edit`): edit title/description; add/reorder/delete questions; per
  question: prompt, marks, 2+ options, exactly one correct; settings (time limit, results
  visibility, [require_login]); save draft; preview; publish (generates slug, `status=published`);
  copy link; close quiz.
- **Results** (`/[quizId]/results`): table of participant (username), score, submitted_at;
  per-question correct-%; drill into one submission. (CSV export OUT for v1.)

## 14. Participant flow (`/q/[slug]`)
1. Open link. Not authed → `/login?next=/q/[slug]`.
2. `get_public_quiz` renders intro (title, #questions, total marks, time limit).
3. Start → `start_attempt` (creates/resumes submission, returns deadline + questions).
4. Answer MCQs; timer counts to `deadline_at`.
5. Submit (manual or auto at deadline) → `submit_quiz` grades.
6. Show score/breakdown per `results_visibility`.
Already attempted → "already submitted" + result if allowed.

## 15. Registry + SEO
- `tools.ts`: push `ToolItemData { id:'quiz-maker', title:'MCQ Quiz Maker', category:<pick>,
  categoryLabel, desc, path:'/tools/quiz-maker', icon: ListChecks, tags:['Quiz','MCQ','Exam'],
  badge:'New' }`.
- `tools/quiz-maker/layout.tsx` (server): `metadata` (title/description/keywords/canonical/OG/
  twitter) + JSON-LD.
- `/q/[slug]`: `robots: noindex,nofollow`; not in `sitemap.ts`.

## 16. Implementation order
1. `supabase/setup.sql`: 5 tables + RLS + 4 RPCs — run once in the Supabase SQL editor.
2. Register tool in `tools.ts` + server `layout.tsx` (SEO + AdSlot landing).
3. Creator dashboard + builder (browser client + RLS).
4. Public `/q/[slug]` attempt flow (RPCs) + countdown.
5. Results view + analytics.
6. Honesty pass: privacy copy + tool description. Verify with `npm run build`.

## 17. Open questions
- [ ] Login-required vs per-quiz `require_login` toggle (§4).
- [ ] Directory **category** for the tool (new "Education/Forms" vs an existing one).
- [ ] Slug scheme (nanoid length / collision handling).
- [ ] Autosave vs explicit save in the builder.
- [ ] Show participant email to creator? (needs a `profiles` change) — default: username only.

## 18. Non-goals (v1)
No payments, no AI question generation, no media uploads, no multiple-correct, no CSV, no
randomization. Revisit after the MVP ships.
