-- ToolOut — Link Shortener schema, RLS, and security-definer RPCs.
-- Run this once in the Supabase SQL editor AFTER supabase/setup.sql (it depends on
-- auth.users and the citext extension created there). Companion to setup.sql/quiz.sql.
--
-- Model: login-required creation. Every short link is owned by the auth user that made it
-- (creator_id), so links are accountable, rate-limitable, and killable (is_blocked) — this is
-- what replaces an external malware scanner for a no-signup public shortener. Creation goes
-- through create_short_link (security definer) so URL/alias validation, the reserved-word
-- blocklist, and the per-user rate limit are enforced server-side and cannot be bypassed by a
-- direct client insert. Public resolution (the /s/<code> redirect) uses resolve_short_link,
-- which returns only the destination of a non-blocked link.

-- ============================ table ============================
create table if not exists public.short_links (
  id uuid primary key default gen_random_uuid(),
  code citext unique not null,                                   -- case-insensitive; used in /s/<code>
  destination text not null,
  creator_id uuid not null references auth.users (id) on delete cascade,
  is_blocked boolean not null default false,                     -- kill switch; hides from resolution
  created_at timestamptz not null default now()
);
create index if not exists short_links_creator_idx on public.short_links (creator_id);

-- ============================ RLS ============================
alter table public.short_links enable row level security;

-- Owner may read and delete their own links (powers the "Your links" list + delete). There is
-- deliberately NO insert/update policy: creation is funneled through create_short_link so the
-- validation + rate limit always run; a direct client insert has no policy and is refused.
drop policy if exists "short_links_select_own" on public.short_links;
create policy "short_links_select_own" on public.short_links
  for select using (auth.uid() = creator_id);

drop policy if exists "short_links_delete_own" on public.short_links;
create policy "short_links_delete_own" on public.short_links
  for delete using (auth.uid() = creator_id);

-- ============================ RPCs ============================
-- Create a short link. Returns { code, destination } on success, or { error: '<reason>' } for a
-- handled validation failure (the client maps the reason to a friendly message). security definer
-- + set search_path = public, same style as the quiz RPCs and username_available.
create or replace function public.create_short_link(p_destination text, p_alias text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_dest text := btrim(coalesce(p_destination, ''));
  v_alias text := nullif(lower(btrim(coalesce(p_alias, ''))), '');
  v_alphabet text := '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  v_code text;
  v_recent int;
  v_try int := 0;
  i int;
  v_reserved text[] := array[
    's','api','admin','administrator','login','logout','signin','signup','account','auth',
    'tools','tool','about','contact','privacy','terms','sitemap','robots','manifest','ads',
    'new','edit','delete','null','undefined','static','assets','public','app','help','support',
    'settings','dashboard','q','favicon','_next'
  ];
begin
  if v_uid is null then return jsonb_build_object('error', 'auth_required'); end if;

  -- Destination validation (this RPC is the security boundary; the client validates too for UX).
  if v_dest = '' then return jsonb_build_object('error', 'empty_destination'); end if;
  if length(v_dest) > 2048 then return jsonb_build_object('error', 'destination_too_long'); end if;
  if lower(v_dest) !~ '^https?://' then return jsonb_build_object('error', 'invalid_scheme'); end if;
  -- No shortening our own short links (prevents redirect chains/loops).
  if lower(v_dest) ~ 'toolout\.online/s/' then return jsonb_build_object('error', 'loop_not_allowed'); end if;

  -- Per-user rate limit: at most 30 links created per rolling hour.
  select count(*) into v_recent from public.short_links
    where creator_id = v_uid and created_at > now() - interval '1 hour';
  if v_recent >= 30 then return jsonb_build_object('error', 'rate_limited'); end if;

  -- Custom alias path.
  if v_alias is not null then
    if v_alias !~ '^[a-z0-9-]{3,32}$' or v_alias ~ '^-' or v_alias ~ '-$' then
      return jsonb_build_object('error', 'invalid_alias');
    end if;
    if v_alias = any(v_reserved) then return jsonb_build_object('error', 'reserved_alias'); end if;
    if exists (select 1 from public.short_links where code = v_alias::citext) then
      return jsonb_build_object('error', 'alias_taken');
    end if;
    begin
      insert into public.short_links (code, destination, creator_id)
      values (v_alias, v_dest, v_uid);
    exception when unique_violation then
      return jsonb_build_object('error', 'alias_taken');
    end;
    return jsonb_build_object('code', v_alias, 'destination', v_dest);
  end if;

  -- Random code path (7-char base62), retried on the astronomically-unlikely collision.
  loop
    v_try := v_try + 1;
    v_code := '';
    for i in 1..7 loop
      v_code := v_code || substr(v_alphabet, floor(random() * length(v_alphabet))::int + 1, 1);
    end loop;
    begin
      insert into public.short_links (code, destination, creator_id)
      values (v_code, v_dest, v_uid);
      return jsonb_build_object('code', v_code, 'destination', v_dest);
    exception when unique_violation then
      if v_try >= 6 then return jsonb_build_object('error', 'code_generation_failed'); end if;
    end;
  end loop;
end;
$$;
grant execute on function public.create_short_link(text, text) to authenticated;

-- Public resolution for the /s/<code> redirect. Returns the destination of a non-blocked link,
-- or null when the code is unknown or blocked (the route then renders a 404). No row data beyond
-- the destination is exposed, and no creator information leaks.
create or replace function public.resolve_short_link(p_code text)
returns text
language sql
security definer
set search_path = public
stable
as $$
  select destination from public.short_links
  where code = p_code::citext and not is_blocked
  limit 1;
$$;
grant execute on function public.resolve_short_link(text) to anon, authenticated;
