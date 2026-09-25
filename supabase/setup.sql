-- ToolOut — Supabase schema, RLS, trigger, and RPC.
-- Run this once in the Supabase SQL editor (Dashboard -> SQL Editor -> New query).
-- Manual dashboard steps (auth settings + email templates) are documented at the bottom.

-- Case-insensitive usernames.
create extension if not exists citext;

-- ============================ profiles ============================
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username citext unique not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Owners read/update their own profile; rows are created by the trigger below, not clients.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Create the profile from the signup metadata username, inside the signup transaction, so a
-- duplicate username makes the whole signUp fail atomically (no orphaned auth user).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, new.raw_user_meta_data ->> 'username');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Pre-signup UX only: returns a boolean, never any row data. Unique index is the real guard.
create or replace function public.username_available(candidate text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select not exists (select 1 from public.profiles where username = candidate::citext);
$$;

grant execute on function public.username_available(text) to anon, authenticated;

-- ======================== user_preferences ========================
create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  saved jsonb not null default '[]'::jsonb,
  recent jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_preferences enable row level security;

drop policy if exists "prefs_select_own" on public.user_preferences;
create policy "prefs_select_own" on public.user_preferences
  for select using (auth.uid() = user_id);

drop policy if exists "prefs_insert_own" on public.user_preferences;
create policy "prefs_insert_own" on public.user_preferences
  for insert with check (auth.uid() = user_id);

drop policy if exists "prefs_update_own" on public.user_preferences;
create policy "prefs_update_own" on public.user_preferences
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ======================== contact_messages ========================
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text,
  email text,
  subject text,
  message text,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

-- Anyone may submit; nobody may read through the API (no select policy) — read in dashboard.
drop policy if exists "contact_insert_any" on public.contact_messages;
create policy "contact_insert_any" on public.contact_messages
  for insert to anon, authenticated with check (true);

-- ========================= DASHBOARD STEPS =========================
-- Authentication -> Sign In / Providers -> Email:  keep "Confirm email" = ON.
-- Authentication -> URL Configuration:
--   Site URL           = http://localhost:3000   (use https://toolout.online in production)
--   Redirect URLs      add: http://localhost:3000/auth/confirm , http://localhost:3000/auth/reset
--                      and the production equivalents on toolout.online
-- Authentication -> Emails -> Templates:  point the link in BOTH the "Confirm signup" and
--   "Reset Password" templates at our handler (token_hash flow used by @supabase/ssr):
--
--   Confirm signup:
--     <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/account">Confirm your email</a>
--
--   Reset Password:
--     <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/auth/reset">Reset your password</a>
