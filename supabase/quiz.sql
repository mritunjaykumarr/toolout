-- ToolOut — MCQ Quiz Maker schema, RLS, and security-definer RPCs.
-- Run this once in the Supabase SQL editor AFTER supabase/setup.sql (it depends on
-- public.profiles and auth.users). Companion to setup.sql; kept in its own file so the
-- quiz feature reviews in isolation. See quiz.md §7–§9 for the design.
--
-- Model: single-answer MCQs. Option.is_correct is SECRET — participants never read the
-- options table directly (no participant RLS policy); all participant reads/writes go
-- through the security-definer RPCs below, which run as owner and return sanitized shapes.

-- ============================ tables ============================
create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references auth.users (id) on delete cascade,
  slug text unique,
  title text not null default 'Untitled quiz',
  description text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published', 'closed')),
  settings jsonb not null default
    '{"time_limit_seconds": null, "results_visibility": "immediate", "require_login": true}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists quizzes_creator_idx on public.quizzes (creator_id);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  prompt text not null default '',
  marks int not null default 1,
  position int not null default 0
);
create index if not exists questions_quiz_idx on public.questions (quiz_id);

create table if not exists public.options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  label text not null default '',
  is_correct boolean not null default false, -- SECRET: never exposed to participants
  position int not null default 0
);
create index if not exists options_question_idx on public.options (question_id);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'in_progress' check (status in ('in_progress', 'submitted')),
  started_at timestamptz not null default now(),
  deadline_at timestamptz,          -- null = untimed
  submitted_at timestamptz,
  score int,
  max_score int,
  unique (quiz_id, user_id)         -- one attempt per user per quiz
);
create index if not exists submissions_quiz_idx on public.submissions (quiz_id);

create table if not exists public.submission_answers (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  selected_option_id uuid references public.options (id) on delete set null, -- null = skipped
  awarded_marks int not null default 0,
  unique (submission_id, question_id)
);
create index if not exists submission_answers_submission_idx
  on public.submission_answers (submission_id);

-- ============================ RLS ============================
alter table public.quizzes enable row level security;
alter table public.questions enable row level security;
alter table public.options enable row level security;
alter table public.submissions enable row level security;
alter table public.submission_answers enable row level security;

-- quizzes: owner has full control (mirrors user_preferences policies).
drop policy if exists "quizzes_select_own" on public.quizzes;
create policy "quizzes_select_own" on public.quizzes
  for select using (auth.uid() = creator_id);
drop policy if exists "quizzes_insert_own" on public.quizzes;
create policy "quizzes_insert_own" on public.quizzes
  for insert with check (auth.uid() = creator_id);
drop policy if exists "quizzes_update_own" on public.quizzes;
create policy "quizzes_update_own" on public.quizzes
  for update using (auth.uid() = creator_id) with check (auth.uid() = creator_id);
drop policy if exists "quizzes_delete_own" on public.quizzes;
create policy "quizzes_delete_own" on public.quizzes
  for delete using (auth.uid() = creator_id);
-- questions: owner control, via the parent quiz's creator_id.
drop policy if exists "questions_all_own" on public.questions;
create policy "questions_all_own" on public.questions
  for all
  using (exists (select 1 from public.quizzes q where q.id = questions.quiz_id and q.creator_id = auth.uid()))
  with check (exists (select 1 from public.quizzes q where q.id = questions.quiz_id and q.creator_id = auth.uid()));

-- options: owner control, via question -> quiz. No participant read policy (is_correct is secret).
drop policy if exists "options_all_own" on public.options;
create policy "options_all_own" on public.options
  for all
  using (exists (
    select 1 from public.questions qq join public.quizzes q on q.id = qq.quiz_id
    where qq.id = options.question_id and q.creator_id = auth.uid()))
  with check (exists (
    select 1 from public.questions qq join public.quizzes q on q.id = qq.quiz_id
    where qq.id = options.question_id and q.creator_id = auth.uid()));

-- submissions / submission_answers: creator may SELECT rows for quizzes they own. Participants
-- get NO direct select (score would bypass results_visibility) — they use the RPCs below.
drop policy if exists "submissions_select_creator" on public.submissions;
create policy "submissions_select_creator" on public.submissions
  for select using (exists (
    select 1 from public.quizzes q where q.id = submissions.quiz_id and q.creator_id = auth.uid()));
drop policy if exists "answers_select_creator" on public.submission_answers;
create policy "answers_select_creator" on public.submission_answers
  for select using (exists (
    select 1 from public.submissions s join public.quizzes q on q.id = s.quiz_id
    where s.id = submission_answers.submission_id and q.creator_id = auth.uid()));

-- ============================ RPCs ============================
-- All security-definer + set search_path = public (same style as username_available). They run
-- as owner (bypass RLS) and return only sanitized shapes; is_correct is never returned to
-- participants. Authoring (create/edit/publish/close) uses the browser client against RLS.

-- Public read of a published quiz — is_correct stripped. Null when not found/unpublished.
create or replace function public.get_public_quiz(p_slug text)
returns jsonb
language sql
security definer
set search_path = public
stable
as $$
  select jsonb_build_object(
    'id', q.id,
    'title', q.title,
    'description', q.description,
    'status', q.status,
    'settings', jsonb_build_object(
      'time_limit_seconds', q.settings -> 'time_limit_seconds',
      'results_visibility', q.settings -> 'results_visibility'
    ),
    'questions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', qq.id, 'prompt', qq.prompt, 'marks', qq.marks, 'position', qq.position,
        'options', coalesce((
          select jsonb_agg(jsonb_build_object('id', o.id, 'label', o.label, 'position', o.position)
                           order by o.position, o.id)
          from public.options o where o.question_id = qq.id
        ), '[]'::jsonb)
      ) order by qq.position, qq.id)
      from public.questions qq where qq.quiz_id = q.id
    ), '[]'::jsonb)
  )
  from public.quizzes q
  where q.slug = p_slug and q.status = 'published';
$$;
grant execute on function public.get_public_quiz(text) to anon, authenticated;
-- Start (or idempotently resume) an attempt. A refresh cannot reset the timer because the
-- deadline is persisted on first start. Returns { submission_id, deadline_at, questions, title }.
create or replace function public.start_attempt(p_slug text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_quiz public.quizzes;
  v_sub public.submissions;
  v_deadline timestamptz;
  v_tl int;
begin
  if v_uid is null then return jsonb_build_object('error', 'auth_required'); end if;
  select * into v_quiz from public.quizzes where slug = p_slug and status = 'published';
  if not found then return jsonb_build_object('error', 'not_found'); end if;

  select * into v_sub from public.submissions where quiz_id = v_quiz.id and user_id = v_uid;
  if found then
    -- Already finished: hand back the submission id (not an error) so the client can fetch the
    -- visibility-gated result via get_my_result. No answers/score are exposed here.
    if v_sub.status = 'submitted' then
      return jsonb_build_object('already_submitted', true, 'submission_id', v_sub.id);
    end if;
    v_deadline := v_sub.deadline_at; -- resume: keep the original deadline
  else
    v_tl := nullif(v_quiz.settings ->> 'time_limit_seconds', '')::int;
    if v_tl is not null then v_deadline := now() + make_interval(secs => v_tl); else v_deadline := null; end if;
    insert into public.submissions (quiz_id, user_id, status, started_at, deadline_at)
    values (v_quiz.id, v_uid, 'in_progress', now(), v_deadline)
    returning * into v_sub;
  end if;

  return jsonb_build_object(
    'submission_id', v_sub.id,
    'deadline_at', v_deadline,
    'title', v_quiz.title,
    'questions', public.get_public_quiz(p_slug) -> 'questions'
  );
end;
$$;
grant execute on function public.start_attempt(text) to authenticated;

-- Grade and finalize. Deadline enforced by the persisted deadline_at (a tampered/late client
-- gains no extra time). Returns score+breakdown only when results_visibility = 'immediate'.
create or replace function public.submit_quiz(p_submission_id uuid, p_answers jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_sub public.submissions;
  v_quiz public.quizzes;
  v_visibility text;
  v_score int := 0;
  v_max int := 0;
  r record;
  v_selected uuid;
  v_correct uuid;
begin
  if v_uid is null then return jsonb_build_object('error', 'auth_required'); end if;
  select * into v_sub from public.submissions where id = p_submission_id;
  if not found or v_sub.user_id <> v_uid then return jsonb_build_object('error', 'not_found'); end if;
  if v_sub.status = 'submitted' then return jsonb_build_object('error', 'already_attempted'); end if;
  select * into v_quiz from public.quizzes where id = v_sub.quiz_id;

  for r in select id, marks from public.questions where quiz_id = v_quiz.id loop
    v_max := v_max + r.marks;
    select (elem ->> 'selected_option_id')::uuid into v_selected
      from jsonb_array_elements(p_answers) elem
      where (elem ->> 'question_id')::uuid = r.id
      limit 1;
    -- Ignore an option that does not belong to this question.
    if v_selected is not null and not exists (
      select 1 from public.options where id = v_selected and question_id = r.id) then
      v_selected := null;
    end if;
    select id into v_correct from public.options where question_id = r.id and is_correct limit 1;
    insert into public.submission_answers (submission_id, question_id, selected_option_id, awarded_marks)
    values (v_sub.id, r.id, v_selected,
            case when v_selected is not null and v_selected = v_correct then r.marks else 0 end)
    on conflict (submission_id, question_id) do update
      set selected_option_id = excluded.selected_option_id, awarded_marks = excluded.awarded_marks;
    if v_selected is not null and v_selected = v_correct then v_score := v_score + r.marks; end if;
  end loop;

  update public.submissions
    set status = 'submitted', submitted_at = now(), score = v_score, max_score = v_max
    where id = v_sub.id;

  v_visibility := v_quiz.settings ->> 'results_visibility';
  if v_visibility = 'immediate' then
    return jsonb_build_object('status', 'submitted', 'visible', true,
      'score', v_score, 'max_score', v_max, 'breakdown', public._result_breakdown(v_sub.id));
  end if;
  return jsonb_build_object('status', 'submitted', 'visible', false);
end;
$$;
grant execute on function public.submit_quiz(uuid, jsonb) to authenticated;
-- Internal helper: per-question result breakdown for one submission. Reveals correct_option_id,
-- so it is callable ONLY by the definer RPCs above/below (which run as owner) — never directly.
create or replace function public._result_breakdown(p_submission_id uuid)
returns jsonb
language sql
security definer
set search_path = public
stable
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'question_id', qq.id, 'prompt', qq.prompt, 'marks', qq.marks, 'position', qq.position,
    'selected_option_id', sa.selected_option_id,
    'correct_option_id', (select id from public.options where question_id = qq.id and is_correct limit 1),
    'awarded_marks', coalesce(sa.awarded_marks, 0),
    'options', coalesce((
      select jsonb_agg(jsonb_build_object('id', o.id, 'label', o.label, 'position', o.position)
                        order by o.position, o.id)
      from public.options o where o.question_id = qq.id), '[]'::jsonb)
  ) order by qq.position, qq.id), '[]'::jsonb)
  from public.questions qq
  join public.submissions s on s.id = p_submission_id
  left join public.submission_answers sa on sa.question_id = qq.id and sa.submission_id = p_submission_id
  where qq.quiz_id = s.quiz_id;
$$;
revoke all on function public._result_breakdown(uuid) from public;

-- A participant's own result, gated by results_visibility (immediate | after_close | never).
create or replace function public.get_my_result(p_submission_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_sub public.submissions;
  v_quiz public.quizzes;
  v_vis text;
begin
  if v_uid is null then return jsonb_build_object('error', 'auth_required'); end if;
  select * into v_sub from public.submissions where id = p_submission_id;
  if not found or v_sub.user_id <> v_uid then return jsonb_build_object('error', 'not_found'); end if;
  select * into v_quiz from public.quizzes where id = v_sub.quiz_id;
  if v_sub.status <> 'submitted' then
    return jsonb_build_object('status', v_sub.status, 'deadline_at', v_sub.deadline_at);
  end if;
  v_vis := v_quiz.settings ->> 'results_visibility';
  if v_vis = 'immediate' or (v_vis = 'after_close' and v_quiz.status = 'closed') then
    return jsonb_build_object('status', 'submitted', 'visible', true,
      'score', v_sub.score, 'max_score', v_sub.max_score, 'breakdown', public._result_breakdown(v_sub.id));
  end if;
  return jsonb_build_object('status', 'submitted', 'visible', false);
end;
$$;
grant execute on function public.get_my_result(uuid) to authenticated;

-- Creator's results view: roster (with participant username from profiles) + per-question stats.
-- Owner-checked; reads profiles as owner so it works despite profiles' owner-only RLS.
create or replace function public.get_quiz_results(p_quiz_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_quiz public.quizzes;
begin
  if v_uid is null then return jsonb_build_object('error', 'auth_required'); end if;
  select * into v_quiz from public.quizzes where id = p_quiz_id;
  if not found or v_quiz.creator_id <> v_uid then return jsonb_build_object('error', 'not_found'); end if;
  return jsonb_build_object(
    'quiz', jsonb_build_object('id', v_quiz.id, 'title', v_quiz.title, 'status', v_quiz.status, 'slug', v_quiz.slug),
    'submissions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'submission_id', s.id, 'username', p.username::text, 'status', s.status,
        'score', s.score, 'max_score', s.max_score, 'submitted_at', s.submitted_at
      ) order by s.submitted_at desc nulls last)
      from public.submissions s left join public.profiles p on p.id = s.user_id
      where s.quiz_id = p_quiz_id and s.status = 'submitted'
    ), '[]'::jsonb),
    'question_stats', coalesce((
      select jsonb_agg(jsonb_build_object(
        'question_id', qq.id, 'prompt', qq.prompt, 'marks', qq.marks, 'position', qq.position,
        'answered', (select count(*) from public.submission_answers sa join public.submissions s2 on s2.id = sa.submission_id
                     where sa.question_id = qq.id and s2.status = 'submitted' and sa.selected_option_id is not null),
        'correct', (select count(*) from public.submission_answers sa join public.submissions s2 on s2.id = sa.submission_id
                    where sa.question_id = qq.id and s2.status = 'submitted' and sa.awarded_marks > 0)
      ) order by qq.position, qq.id)
      from public.questions qq where qq.quiz_id = p_quiz_id
    ), '[]'::jsonb)
  );
end;
$$;
grant execute on function public.get_quiz_results(uuid) to authenticated;
