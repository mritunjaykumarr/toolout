-- ============================================================================
-- Migration 001: Organizations, Roles, Atomic Numbering, Composite FKs,
--                Tax & Immutability Triggers, RLS & Storage Policies
-- ============================================================================

create schema if not exists extensions;

create extension if not exists pgcrypto with schema extensions;
create extension if not exists citext with schema extensions;
create extension if not exists pg_trgm with schema extensions;
create extension if not exists unaccent with schema extensions;

set search_path to public, extensions;

-- Enums
do $$ begin
  create type public.org_role as enum ('viewer', 'member', 'admin', 'owner');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.org_member_status as enum ('active', 'invited', 'suspended');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.invoice_status as enum ('draft', 'sent', 'viewed', 'paid', 'overdue', 'void');
exception when duplicate_object then null; end $$;

-- Internal helpers
create or replace function public.org_role_rank(r public.org_role)
returns int
language sql
immutable
set search_path = public, extensions
as $$
  select case r
    when 'viewer' then 1
    when 'member' then 2
    when 'admin'  then 3
    when 'owner'  then 4
  end;
$$;

create or replace function public.try_parse_uuid(p_val text)
returns uuid
language plpgsql
immutable
set search_path = public, extensions
as $$
begin
  return p_val::uuid;
exception when others then
  return null;
end;
$$;

-- ============================ organizations ============================
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  logo_path text,
  financial_year_start_month smallint not null default 4 check (financial_year_start_month between 1 and 12),
  default_currency text not null default 'INR',
  invoice_prefix text not null default 'INV' check (length(invoice_prefix) between 1 and 8),
  invoice_number_format text not null default '{PREFIX}/{FY}/{SEQ}',
  created_by uuid references auth.users(id) default auth.uid(),
  updated_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ======================= organization_members ==========================
create table if not exists public.organization_members (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.org_role not null default 'member',
  status public.org_member_status not null default 'active',
  invited_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (org_id, user_id)
);

create index if not exists idx_org_members_user_active
  on public.organization_members (user_id, org_id)
  where status = 'active';

-- ============================ invitations ==============================
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  email citext not null,
  role public.org_role not null default 'member',
  token text not null unique default encode(gen_random_bytes(24), 'hex'),
  invited_by uuid not null references auth.users(id) default auth.uid(),
  accepted_by uuid references auth.users(id),
  accepted_at timestamptz,
  expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now()
);

create index if not exists idx_invitations_org_email on public.invitations (org_id, email);

-- ===================== RLS Membership Helper ===========================
create or replace function public.is_org_member(
  p_org_id uuid,
  p_min_role public.org_role default 'viewer'
)
returns boolean
language sql
stable
security definer
set search_path = public, extensions
as $$
  select exists (
    select 1
    from public.organization_members m
    where m.org_id = p_org_id
      and m.user_id = auth.uid()
      and m.status = 'active'
      and public.org_role_rank(m.role) >= public.org_role_rank(p_min_role)
  );
$$;

revoke all on function public.is_org_member(uuid, public.org_role) from public;
grant execute on function public.is_org_member(uuid, public.org_role) to authenticated;

-- ================= Owner Protection Trigger ============================
create or replace function public.guard_organization_member_roles()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_active_owners int;
  v_actor_is_owner boolean;
begin
  if current_setting('app.bypass_owner_guard', true) = 'on' then
    return coalesce(new, old);
  end if;

  if tg_op in ('INSERT', 'UPDATE') then
    if (new.role = 'owner') or (tg_op = 'UPDATE' and old.role = 'owner') then
      v_actor_is_owner := public.is_org_member(new.org_id, 'owner');
      if not coalesce(v_actor_is_owner, false) then
        raise exception 'Only organization owners can assign or change the owner role';
      end if;
    end if;
  end if;

  if tg_op = 'DELETE' and old.role = 'owner' then
    if not coalesce(public.is_org_member(old.org_id, 'owner'), false) then
      raise exception 'Only organization owners can remove an owner';
    end if;
  end if;

  if (tg_op = 'DELETE' and old.role = 'owner' and old.status = 'active')
     or (tg_op = 'UPDATE' and old.role = 'owner' and old.status = 'active' and (new.role <> 'owner' or new.status <> 'active')) then
    select count(*) into v_active_owners
    from public.organization_members
    where org_id = old.org_id
      and role = 'owner'
      and status = 'active'
      and id <> old.id;

    if v_active_owners = 0 then
      raise exception 'Cannot remove or demote the last active owner of an organization';
    end if;
  end if;

  if tg_op = 'UPDATE' then
    new.updated_at := now();
  end if;

  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_guard_org_member_roles on public.organization_members;
create trigger trg_guard_org_member_roles
  before insert or update or delete on public.organization_members
  for each row execute function public.guard_organization_member_roles();

-- ======================== business_profiles ============================
create table if not exists public.business_profiles (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  address text,
  tax_id text,
  gstin text,
  state_code text,
  bank_details text,
  logo_path text,
  is_default boolean not null default false,
  created_by uuid not null references auth.users(id) default auth.uid(),
  updated_by uuid not null references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, org_id)
);

create index if not exists idx_business_profiles_org on public.business_profiles (org_id);

-- ============================= clients =================================
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  address text,
  tax_id text,
  gstin text,
  state_code text,
  notes text,
  created_by uuid not null references auth.users(id) default auth.uid(),
  updated_by uuid not null references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, org_id)
);

create index if not exists idx_clients_org_name on public.clients (org_id, name);

-- ======================== org_invoice_sequences ========================
create table if not exists public.org_invoice_sequences (
  org_id uuid not null references public.organizations(id) on delete cascade,
  fiscal_year_key text not null,
  last_seq integer not null default 0,
  primary key (org_id, fiscal_year_key)
);

create or replace function public.allocate_invoice_number(
  p_org_id uuid,
  p_issue_date date default current_date
)
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_prefix text;
  v_format text;
  v_fy_start smallint;
  v_fy_start_year int;
  v_fy_label text;
  v_seq int;
  v_res text;
begin
  select invoice_prefix, invoice_number_format, financial_year_start_month
    into v_prefix, v_format, v_fy_start
  from public.organizations
  where id = p_org_id;

  if not found then
    raise exception 'Organization % not found', p_org_id;
  end if;

  if extract(month from p_issue_date)::int >= v_fy_start then
    v_fy_start_year := extract(year from p_issue_date)::int;
  else
    v_fy_start_year := extract(year from p_issue_date)::int - 1;
  end if;

  if v_fy_start = 1 then
    v_fy_label := right(v_fy_start_year::text, 2);
  else
    v_fy_label := right(v_fy_start_year::text, 2) || '-' || right((v_fy_start_year + 1)::text, 2);
  end if;

  insert into public.org_invoice_sequences (org_id, fiscal_year_key, last_seq)
  values (p_org_id, v_fy_label, 1)
  on conflict (org_id, fiscal_year_key)
  do update set last_seq = public.org_invoice_sequences.last_seq + 1
  returning last_seq into v_seq;

  v_res := replace(v_format, '{PREFIX}', v_prefix);
  v_res := replace(v_res, '{FY}', v_fy_label);
  v_res := replace(v_res, '{SEQ}', lpad(v_seq::text, 4, '0'));

  if length(v_res) > 16 then
    v_res := left(v_prefix, greatest(1, 16 - length(v_fy_label) - 6)) || '/' || v_fy_label || '/' || lpad(v_seq::text, 4, '0');
    v_res := left(v_res, 16);
  end if;

  return v_res;
end;
$$;

revoke all on function public.allocate_invoice_number(uuid, date) from public, anon, authenticated;

-- ============================= invoices ================================
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  client_id uuid,
  business_profile_id uuid,
  invoice_number text not null default ('DRF-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)))
    check (length(invoice_number) <= 16),
  status public.invoice_status not null default 'draft',
  issue_date date not null default current_date,
  due_date date,
  paid_at timestamptz,
  currency text not null default 'INR',
  place_of_supply text not null default '',
  gstin_snapshot jsonb,
  subtotal numeric(14,2) not null default 0,
  tax_rate numeric(6,2) not null default 0,
  tax_amount numeric(14,2) not null default 0,
  tax_breakdown jsonb not null default '[]'::jsonb,
  discount numeric(14,2) not null default 0,
  total numeric(14,2) not null default 0,
  notes text default '',
  payment_reference text default '',
  client_name_cache text not null default '',
  items_summary_text text not null default '',
  search_tsv tsvector,
  sent_snapshot jsonb,
  pdf_storage_path text,
  pdf_version integer not null default 0,
  is_archived boolean not null default false,
  archived_fy text,
  deleted_at timestamptz,
  created_by uuid not null references auth.users(id) default auth.uid(),
  updated_by uuid not null references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, org_id),
  unique (org_id, invoice_number),
  foreign key (client_id, org_id) references public.clients (id, org_id),
  foreign key (business_profile_id, org_id) references public.business_profiles (id, org_id)
);

-- =========================== invoice_items =============================
create table if not exists public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  invoice_id uuid not null,
  position integer not null default 0,
  description text not null,
  hsn_sac text not null default '',
  quantity numeric(12,3) not null default 1 check (quantity >= 0),
  rate numeric(14,2) not null default 0 check (rate >= 0),
  tax_rate numeric(6,2) not null default 0 check (tax_rate >= 0 and tax_rate <= 100),
  line_total numeric(14,2) generated always as (round(quantity * rate, 2)) stored,
  line_tax numeric(14,2) generated always as (round(round(quantity * rate, 2) * tax_rate / 100.0, 2)) stored,
  created_by uuid not null references auth.users(id) default auth.uid(),
  updated_by uuid not null references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (invoice_id, org_id) references public.invoices (id, org_id) on delete cascade
);

create index if not exists idx_invoice_items_org_invoice on public.invoice_items (org_id, invoice_id, position);

-- ========================== tags & invoice_tags ========================
create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  color text not null default '#C73E14',
  created_by uuid not null references auth.users(id) default auth.uid(),
  updated_by uuid not null references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  unique (id, org_id)
);

create unique index if not exists idx_tags_org_lower_name on public.tags (org_id, lower(name));

create table if not exists public.invoice_tags (
  org_id uuid not null references public.organizations(id) on delete cascade,
  invoice_id uuid not null,
  tag_id uuid not null,
  created_by uuid not null references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  primary key (invoice_id, tag_id),
  foreign key (invoice_id, org_id) references public.invoices (id, org_id) on delete cascade,
  foreign key (tag_id, org_id) references public.tags (id, org_id) on delete cascade
);

create index if not exists idx_invoice_tags_org_tag on public.invoice_tags (org_id, tag_id, invoice_id);

-- ============================= saved_views =============================
create table if not exists public.saved_views (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  filters jsonb not null default '{}'::jsonb,
  sort jsonb not null default '{"field":"issue_date","dir":"desc"}'::jsonb,
  is_shared boolean not null default false,
  is_pinned boolean not null default false,
  is_default boolean not null default false,
  created_by uuid not null references auth.users(id) default auth.uid(),
  updated_by uuid not null references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_saved_views_org on public.saved_views (org_id, is_shared, created_by);

-- ============================ activity_log =============================
create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  invoice_id uuid,
  client_id uuid,
  action text not null check (action in ('created','edited','sent','viewed','paid','voided','restored','trashed','archived','attachment_added')),
  actor_id uuid references auth.users(id),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  foreign key (invoice_id, org_id) references public.invoices (id, org_id) on delete cascade,
  foreign key (client_id, org_id) references public.clients (id, org_id)
);

create index if not exists idx_activity_log_org_invoice on public.activity_log (org_id, invoice_id, created_at desc);

-- ===================== attachments & pdf versions ======================
create table if not exists public.invoice_attachments (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  invoice_id uuid not null,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null,
  storage_path text not null,
  created_by uuid not null references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  foreign key (invoice_id, org_id) references public.invoices (id, org_id) on delete cascade
);

create index if not exists idx_invoice_attachments_org_inv on public.invoice_attachments (org_id, invoice_id);

create table if not exists public.invoice_pdf_versions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  invoice_id uuid not null,
  version integer not null,
  storage_path text not null,
  snapshot jsonb not null,
  created_by uuid not null references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  unique (invoice_id, version),
  foreign key (invoice_id, org_id) references public.invoices (id, org_id) on delete cascade
);

-- ================ Server Totals, Locking, Immutability & Audit =========
create or replace function public.recompute_invoice_totals(p_invoice_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_inv public.invoices%rowtype;
  v_sub numeric(14,2) := 0;
  v_tax numeric(14,2) := 0;
  v_breakdown jsonb := '[]'::jsonb;
  v_bp_state text := '';
  v_cl_state text := '';
  v_interstate boolean := false;
begin
  select * into v_inv from public.invoices where id = p_invoice_id;
  if not found or v_inv.status <> 'draft' then
    return;
  end if;

  if v_inv.business_profile_id is not null then
    select coalesce(state_code, '') into v_bp_state from public.business_profiles where id = v_inv.business_profile_id;
  end if;
  if v_inv.client_id is not null then
    select coalesce(state_code, '') into v_cl_state from public.clients where id = v_inv.client_id;
  end if;

  v_interstate := (v_bp_state <> '' and coalesce(nullif(v_inv.place_of_supply, ''), v_cl_state) <> '' and v_bp_state <> coalesce(nullif(v_inv.place_of_supply, ''), v_cl_state));

  select
    coalesce(sum(line_total), 0),
    coalesce(sum(line_tax), 0),
    coalesce(jsonb_agg(jsonb_build_object(
      'tax_rate', t.tax_rate,
      'taxable', t.taxable,
      'cgst', case when v_interstate then 0 else round(t.tax_sum / 2.0, 2) end,
      'sgst', case when v_interstate then 0 else t.tax_sum - round(t.tax_sum / 2.0, 2) end,
      'igst', case when v_interstate then t.tax_sum else 0 end,
      'total_tax', t.tax_sum
    ) order by t.tax_rate), '[]'::jsonb)
  into v_sub, v_tax, v_breakdown
  from (
    select
      tax_rate,
      sum(line_total) as taxable,
      sum(line_tax) as tax_sum
    from public.invoice_items
    where invoice_id = p_invoice_id
    group by tax_rate
  ) t;

  update public.invoices
  set
    subtotal = v_sub,
    tax_amount = v_tax,
    tax_breakdown = v_breakdown,
    total = greatest(0, round(v_sub + v_tax - coalesce(discount, 0), 2)),
    updated_at = now()
  where id = p_invoice_id and status = 'draft';
end;
$$;

revoke all on function public.recompute_invoice_totals(uuid) from public, anon, authenticated;

create or replace function public.trg_invoice_items_guard_and_totals()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_inv_id uuid := coalesce(new.invoice_id, old.invoice_id);
  v_status public.invoice_status;
begin
  select status into v_status from public.invoices where id = v_inv_id;
  if not found then
    raise exception 'Parent invoice not found';
  end if;

  if v_status <> 'draft' then
    raise exception 'Cannot modify line items after invoice has been issued (status: %). Void the invoice instead.', v_status;
  end if;

  if tg_op = 'UPDATE' then
    new.updated_at := now();
  end if;

  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_invoice_items_lock_biud on public.invoice_items;
create trigger trg_invoice_items_lock_biud
  before insert or update or delete on public.invoice_items
  for each row execute function public.trg_invoice_items_guard_and_totals();

create or replace function public.trg_invoice_items_recompute_aiud()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_inv_id uuid := coalesce(new.invoice_id, old.invoice_id);
begin
  perform public.recompute_invoice_totals(v_inv_id);
  return null;
end;
$$;

drop trigger if exists trg_invoice_items_recompute on public.invoice_items;
create trigger trg_invoice_items_recompute
  after insert or update or delete on public.invoice_items
  for each row execute function public.trg_invoice_items_recompute_aiud();

create or replace function public.enforce_invoice_immutability()
returns trigger
language plpgsql
set search_path = public, extensions
as $$
begin
  if current_setting('app.allow_retention_purge', true) = 'on' then
    return new;
  end if;

  if current_setting('app.syncing_search_cols', true) = 'on' then
    if new.invoice_number is not distinct from old.invoice_number
       and new.status is not distinct from old.status
       and new.client_id is not distinct from old.client_id
       and new.business_profile_id is not distinct from old.business_profile_id
       and new.issue_date is not distinct from old.issue_date
       and new.due_date is not distinct from old.due_date
       and new.paid_at is not distinct from old.paid_at
       and new.currency is not distinct from old.currency
       and new.place_of_supply is not distinct from old.place_of_supply
       and new.subtotal is not distinct from old.subtotal
       and new.tax_amount is not distinct from old.tax_amount
       and new.tax_breakdown is not distinct from old.tax_breakdown
       and new.discount is not distinct from old.discount
       and new.total is not distinct from old.total
       and new.gstin_snapshot is not distinct from old.gstin_snapshot
       and new.sent_snapshot is not distinct from old.sent_snapshot
       and new.deleted_at is not distinct from old.deleted_at then
      return new;
    end if;
    raise exception 'Search sync trigger attempted to modify non-search columns';
  end if;

  if old.status <> 'draft' then
    if new.invoice_number is distinct from old.invoice_number
       or new.client_id is distinct from old.client_id
       or new.business_profile_id is distinct from old.business_profile_id
       or new.issue_date is distinct from old.issue_date
       or new.due_date is distinct from old.due_date
       or new.currency is distinct from old.currency
       or new.place_of_supply is distinct from old.place_of_supply
       or new.subtotal is distinct from old.subtotal
       or new.tax_amount is distinct from old.tax_amount
       or new.tax_breakdown is distinct from old.tax_breakdown
       or new.discount is distinct from old.discount
       or new.total is distinct from old.total
       or new.gstin_snapshot is distinct from old.gstin_snapshot
       or new.sent_snapshot is distinct from old.sent_snapshot
    then
      raise exception 'Issued invoices are locked; financial fields and snapshots cannot be modified. Void and reissue instead.';
    end if;

    if new.status = 'draft' then
      raise exception 'Issued invoice cannot revert to draft';
    end if;
  else
    new.total := greatest(0, round(coalesce(new.subtotal, 0) + coalesce(new.tax_amount, 0) - coalesce(new.discount, 0), 2));
  end if;

  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_invoice_immutability on public.invoices;
create trigger trg_invoice_immutability
  before update on public.invoices
  for each row execute function public.enforce_invoice_immutability();

create or replace function public.guard_issued_invoice_delete()
returns trigger
language plpgsql
set search_path = public, extensions
as $$
begin
  if old.status <> 'draft' then
    raise exception 'Issued invoices cannot be hard-deleted (status: %). Void instead.', old.status;
  end if;
  return old;
end;
$$;

drop trigger if exists trg_guard_issued_invoice_delete on public.invoices;
create trigger trg_guard_issued_invoice_delete
  before delete on public.invoices
  for each row execute function public.guard_issued_invoice_delete();

-- Server-driven activity_log triggers
create or replace function public.trg_log_invoice_activity()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_actor uuid := coalesce(auth.uid(), new.updated_by, new.created_by);
  v_action text;
begin
  if tg_op = 'INSERT' then
    insert into public.activity_log (org_id, invoice_id, client_id, action, actor_id, metadata)
    values (new.org_id, new.id, new.client_id, 'created', v_actor, jsonb_build_object('invoice_number', new.invoice_number, 'total', new.total));
    return new;
  end if;

  if new.deleted_at is not null and old.deleted_at is null then
    v_action := 'trashed';
  elsif new.deleted_at is null and old.deleted_at is not null then
    v_action := 'restored';
  elsif new.is_archived and not old.is_archived then
    v_action := 'archived';
  elsif new.status is distinct from old.status and new.status in ('sent', 'viewed', 'paid', 'void') then
    v_action := case new.status
      when 'sent' then 'sent'
      when 'viewed' then 'viewed'
      when 'paid' then 'paid'
      when 'void' then 'voided'
    end;
  elsif new.notes is distinct from old.notes
     or new.total is distinct from old.total
     or new.discount is distinct from old.discount
     or new.due_date is distinct from old.due_date
     or new.client_id is distinct from old.client_id then
    v_action := 'edited';
  end if;

  if v_action is not null then
    insert into public.activity_log (org_id, invoice_id, client_id, action, actor_id, metadata)
    values (
      new.org_id,
      new.id,
      new.client_id,
      v_action,
      v_actor,
      jsonb_build_object('from_status', old.status, 'to_status', new.status, 'invoice_number', new.invoice_number)
    );
  end if;

  return new;
end;
$$;

drop trigger if exists trg_invoice_activity_aiu on public.invoices;
create trigger trg_invoice_activity_aiu
  after insert or update on public.invoices
  for each row execute function public.trg_log_invoice_activity();

create or replace function public.trg_log_attachment_activity()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  insert into public.activity_log (org_id, invoice_id, action, actor_id, metadata)
  values (new.org_id, new.invoice_id, 'attachment_added', coalesce(auth.uid(), new.created_by), jsonb_build_object('file_name', new.file_name, 'size_bytes', new.size_bytes));
  return new;
end;
$$;

drop trigger if exists trg_attachment_activity_ai on public.invoice_attachments;
create trigger trg_attachment_activity_ai
  after insert on public.invoice_attachments
  for each row execute function public.trg_log_attachment_activity();

-- ================ Transactional Org Onboarding & Finalize ==============
create or replace function public.create_organization(
  p_name text,
  p_default_currency text default 'INR',
  p_financial_year_start_month smallint default 4,
  p_invoice_prefix text default 'INV',
  p_invoice_number_format text default '{PREFIX}/{FY}/{SEQ}'
)
returns public.organizations
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_org public.organizations%rowtype;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  insert into public.organizations (
    name, default_currency, financial_year_start_month, invoice_prefix, invoice_number_format, created_by, updated_by
  )
  values (
    trim(p_name), p_default_currency, p_financial_year_start_month, upper(trim(p_invoice_prefix)), p_invoice_number_format, v_uid, v_uid
  )
  returning * into v_org;

  perform set_config('app.bypass_owner_guard', 'on', true);
  insert into public.organization_members (org_id, user_id, role, status, invited_by)
  values (v_org.id, v_uid, 'owner', 'active', v_uid);
  perform set_config('app.bypass_owner_guard', 'off', true);

  insert into public.saved_views (org_id, name, filters, is_shared, is_pinned, is_default, created_by, updated_by)
  values
    (v_org.id, 'All', '{}'::jsonb, true, true, true, v_uid, v_uid),
    (v_org.id, 'Drafts', '{"statuses":["draft"]}'::jsonb, true, true, true, v_uid, v_uid),
    (v_org.id, 'Unpaid', '{"payment_state":"unpaid"}'::jsonb, true, true, true, v_uid, v_uid),
    (v_org.id, 'Overdue', '{"overdue_only":true}'::jsonb, true, true, true, v_uid, v_uid),
    (v_org.id, 'Paid this month', '{"statuses":["paid"],"date_preset":"this_month"}'::jsonb, true, true, true, v_uid, v_uid);

  return v_org;
end;
$$;

revoke all on function public.create_organization(text, text, smallint, text, text) from public;
grant execute on function public.create_organization(text, text, smallint, text, text) to authenticated;

create or replace function public.accept_invitation(p_token text)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_user_email text;
  v_inv public.invitations%rowtype;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select email into v_user_email from auth.users where id = v_uid;
  if v_user_email is null then
    raise exception 'User email not found';
  end if;

  select * into v_inv
  from public.invitations
  where token = p_token
  for update;

  if not found then
    raise exception 'Invalid invitation token';
  end if;
  if v_inv.accepted_at is not null then
    raise exception 'Invitation already accepted';
  end if;
  if v_inv.expires_at <= now() then
    raise exception 'Invitation expired';
  end if;
  if lower(v_inv.email::text) <> lower(v_user_email) then
    raise exception 'Invitation email does not match signed-in account';
  end if;

  perform set_config('app.bypass_owner_guard', 'on', true);
  insert into public.organization_members (org_id, user_id, role, status, invited_by)
  values (v_inv.org_id, v_uid, v_inv.role, 'active', v_inv.invited_by)
  on conflict (org_id, user_id)
  do update set role = excluded.role, status = 'active', updated_at = now();
  perform set_config('app.bypass_owner_guard', 'off', true);

  update public.invitations
  set accepted_by = v_uid, accepted_at = now()
  where id = v_inv.id;

  return v_inv.org_id;
end;
$$;

revoke all on function public.accept_invitation(text) from public;
grant execute on function public.accept_invitation(text) to authenticated;

create or replace function public.finalize_invoice(p_invoice_id uuid)
returns public.invoices
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_inv public.invoices%rowtype;
  v_bp jsonb := '{}'::jsonb;
  v_cl jsonb := '{}'::jsonb;
  v_items jsonb := '[]'::jsonb;
  v_num text;
  v_snap jsonb;
  v_gstin_snap jsonb;
begin
  select * into v_inv from public.invoices where id = p_invoice_id for update;
  if not found then
    raise exception 'Invoice not found';
  end if;

  if not (
    public.is_org_member(v_inv.org_id, 'admin')
    or (public.is_org_member(v_inv.org_id, 'member') and v_inv.created_by = v_uid)
  ) then
    raise exception 'Not authorized to finalize this invoice';
  end if;

  if v_inv.status <> 'draft' or v_inv.deleted_at is not null then
    raise exception 'Only active drafts can be finalized';
  end if;

  perform public.recompute_invoice_totals(p_invoice_id);
  select * into v_inv from public.invoices where id = p_invoice_id;

  v_num := public.allocate_invoice_number(v_inv.org_id, v_inv.issue_date);

  if v_inv.business_profile_id is not null then
    select to_jsonb(bp) into v_bp from public.business_profiles bp where id = v_inv.business_profile_id;
  end if;
  if v_inv.client_id is not null then
    select to_jsonb(cl) into v_cl from public.clients cl where id = v_inv.client_id;
  end if;
  select coalesce(jsonb_agg(to_jsonb(it) order by it.position), '[]'::jsonb)
    into v_items from public.invoice_items it where it.invoice_id = p_invoice_id;

  v_gstin_snap := jsonb_build_object(
    'business_gstin', v_bp->>'gstin',
    'business_state_code', v_bp->>'state_code',
    'client_gstin', v_cl->>'gstin',
    'client_state_code', v_cl->>'state_code',
    'place_of_supply', v_inv.place_of_supply
  );

  v_snap := jsonb_build_object(
    'invoice_number', v_num,
    'issue_date', v_inv.issue_date,
    'due_date', v_inv.due_date,
    'currency', v_inv.currency,
    'subtotal', v_inv.subtotal,
    'tax_amount', v_inv.tax_amount,
    'tax_breakdown', v_inv.tax_breakdown,
    'discount', v_inv.discount,
    'total', v_inv.total,
    'business', v_bp,
    'client', v_cl,
    'items', v_items,
    'finalized_at', now(),
    'finalized_by', v_uid
  );

  update public.invoices
  set
    invoice_number = v_num,
    status = 'sent',
    gstin_snapshot = v_gstin_snap,
    sent_snapshot = v_snap,
    updated_by = coalesce(v_uid, updated_by)
  where id = p_invoice_id
  returning * into v_inv;

  return v_inv;
end;
$$;

revoke all on function public.finalize_invoice(uuid) from public;
grant execute on function public.finalize_invoice(uuid) to authenticated;

-- ====================== Enable RLS & Idempotent Policies ===============
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.invitations enable row level security;
alter table public.business_profiles enable row level security;
alter table public.clients enable row level security;
alter table public.org_invoice_sequences enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.tags enable row level security;
alter table public.invoice_tags enable row level security;
alter table public.saved_views enable row level security;
alter table public.activity_log enable row level security;
alter table public.invoice_attachments enable row level security;
alter table public.invoice_pdf_versions enable row level security;

-- organizations
drop policy if exists "org_select" on public.organizations;
create policy "org_select" on public.organizations
  for select using (public.is_org_member(id, 'viewer'));

drop policy if exists "org_update" on public.organizations;
create policy "org_update" on public.organizations
  for update using (public.is_org_member(id, 'admin')) with check (public.is_org_member(id, 'admin'));

drop policy if exists "org_delete" on public.organizations;
create policy "org_delete" on public.organizations
  for delete using (public.is_org_member(id, 'owner'));

-- organization_members
drop policy if exists "org_members_select" on public.organization_members;
create policy "org_members_select" on public.organization_members
  for select using (public.is_org_member(org_id, 'viewer'));

drop policy if exists "org_members_insert" on public.organization_members;
create policy "org_members_insert" on public.organization_members
  for insert with check (public.is_org_member(org_id, 'admin'));

drop policy if exists "org_members_update" on public.organization_members;
create policy "org_members_update" on public.organization_members
  for update using (public.is_org_member(org_id, 'admin')) with check (public.is_org_member(org_id, 'admin'));

drop policy if exists "org_members_delete" on public.organization_members;
create policy "org_members_delete" on public.organization_members
  for delete using (public.is_org_member(org_id, 'admin'));

-- invitations
drop policy if exists "invitations_select" on public.invitations;
create policy "invitations_select" on public.invitations
  for select using (public.is_org_member(org_id, 'admin'));

drop policy if exists "invitations_insert" on public.invitations;
create policy "invitations_insert" on public.invitations
  for insert with check (public.is_org_member(org_id, 'admin'));

drop policy if exists "invitations_update" on public.invitations;
create policy "invitations_update" on public.invitations
  for update using (public.is_org_member(org_id, 'admin')) with check (public.is_org_member(org_id, 'admin'));

drop policy if exists "invitations_delete" on public.invitations;
create policy "invitations_delete" on public.invitations
  for delete using (public.is_org_member(org_id, 'admin'));

-- business_profiles
drop policy if exists "bp_select" on public.business_profiles;
create policy "bp_select" on public.business_profiles
  for select using (public.is_org_member(org_id, 'viewer'));

drop policy if exists "bp_insert" on public.business_profiles;
create policy "bp_insert" on public.business_profiles
  for insert with check (public.is_org_member(org_id, 'admin'));

drop policy if exists "bp_update" on public.business_profiles;
create policy "bp_update" on public.business_profiles
  for update using (public.is_org_member(org_id, 'admin')) with check (public.is_org_member(org_id, 'admin'));

drop policy if exists "bp_delete" on public.business_profiles;
create policy "bp_delete" on public.business_profiles
  for delete using (public.is_org_member(org_id, 'admin'));

-- clients
drop policy if exists "clients_select" on public.clients;
create policy "clients_select" on public.clients
  for select using (public.is_org_member(org_id, 'viewer'));

drop policy if exists "clients_insert" on public.clients;
create policy "clients_insert" on public.clients
  for insert with check (public.is_org_member(org_id, 'member'));

drop policy if exists "clients_update" on public.clients;
create policy "clients_update" on public.clients
  for update using (public.is_org_member(org_id, 'member')) with check (public.is_org_member(org_id, 'member'));

drop policy if exists "clients_delete" on public.clients;
create policy "clients_delete" on public.clients
  for delete using (public.is_org_member(org_id, 'admin'));

-- invoices
drop policy if exists "invoices_select" on public.invoices;
create policy "invoices_select" on public.invoices
  for select using (public.is_org_member(org_id, 'viewer'));

drop policy if exists "invoices_insert" on public.invoices;
create policy "invoices_insert" on public.invoices
  for insert with check (public.is_org_member(org_id, 'member') and created_by = auth.uid());

drop policy if exists "invoices_update" on public.invoices;
create policy "invoices_update" on public.invoices
  for update
  using (
    public.is_org_member(org_id, 'admin')
    or (public.is_org_member(org_id, 'member') and status = 'draft' and created_by = auth.uid() and deleted_at is null)
  )
  with check (
    public.is_org_member(org_id, 'admin')
    or (public.is_org_member(org_id, 'member') and created_by = auth.uid())
  );

drop policy if exists "invoices_delete" on public.invoices;
create policy "invoices_delete" on public.invoices
  for delete using (public.is_org_member(org_id, 'admin') and status = 'draft');

-- invoice_items
drop policy if exists "items_select" on public.invoice_items;
create policy "items_select" on public.invoice_items
  for select using (public.is_org_member(org_id, 'viewer'));

drop policy if exists "items_insert" on public.invoice_items;
create policy "items_insert" on public.invoice_items
  for insert with check (
    public.is_org_member(invoice_items.org_id, 'member')
    and exists (
      select 1 from public.invoices i
      where i.id = invoice_items.invoice_id
        and i.org_id = invoice_items.org_id
        and i.status = 'draft'
        and (public.is_org_member(i.org_id, 'admin') or i.created_by = auth.uid())
    )
  );

drop policy if exists "items_update" on public.invoice_items;
create policy "items_update" on public.invoice_items
  for update
  using (
    public.is_org_member(invoice_items.org_id, 'admin')
    or exists (
      select 1 from public.invoices i
      where i.id = invoice_items.invoice_id
        and i.org_id = invoice_items.org_id
        and i.status = 'draft'
        and i.created_by = auth.uid()
        and public.is_org_member(i.org_id, 'member')
    )
  )
  with check (
    public.is_org_member(invoice_items.org_id, 'admin')
    or exists (
      select 1 from public.invoices i
      where i.id = invoice_items.invoice_id
        and i.org_id = invoice_items.org_id
        and i.status = 'draft'
        and i.created_by = auth.uid()
        and public.is_org_member(i.org_id, 'member')
    )
  );

drop policy if exists "items_delete" on public.invoice_items;
create policy "items_delete" on public.invoice_items
  for delete using (
    public.is_org_member(invoice_items.org_id, 'admin')
    or exists (
      select 1 from public.invoices i
      where i.id = invoice_items.invoice_id
        and i.org_id = invoice_items.org_id
        and i.status = 'draft'
        and i.created_by = auth.uid()
        and public.is_org_member(i.org_id, 'member')
    )
  );

-- tags & invoice_tags
drop policy if exists "tags_select" on public.tags;
create policy "tags_select" on public.tags
  for select using (public.is_org_member(org_id, 'viewer'));

drop policy if exists "tags_insert" on public.tags;
create policy "tags_insert" on public.tags
  for insert with check (public.is_org_member(org_id, 'member'));

drop policy if exists "tags_update" on public.tags;
create policy "tags_update" on public.tags
  for update using (public.is_org_member(org_id, 'admin')) with check (public.is_org_member(org_id, 'admin'));

drop policy if exists "tags_delete" on public.tags;
create policy "tags_delete" on public.tags
  for delete using (public.is_org_member(org_id, 'admin'));

drop policy if exists "itags_select" on public.invoice_tags;
create policy "itags_select" on public.invoice_tags
  for select using (public.is_org_member(org_id, 'viewer'));

drop policy if exists "itags_insert" on public.invoice_tags;
create policy "itags_insert" on public.invoice_tags
  for insert with check (public.is_org_member(org_id, 'member'));

drop policy if exists "itags_delete" on public.invoice_tags;
create policy "itags_delete" on public.invoice_tags
  for delete using (public.is_org_member(org_id, 'member'));

-- saved_views
drop policy if exists "views_select" on public.saved_views;
create policy "views_select" on public.saved_views
  for select using (public.is_org_member(org_id, 'viewer') and (is_shared or created_by = auth.uid()));

drop policy if exists "views_insert" on public.saved_views;
create policy "views_insert" on public.saved_views
  for insert with check (public.is_org_member(org_id, 'member') and created_by = auth.uid());

drop policy if exists "views_update" on public.saved_views;
create policy "views_update" on public.saved_views
  for update
  using (public.is_org_member(org_id, 'admin') or (public.is_org_member(org_id, 'member') and created_by = auth.uid()))
  with check (public.is_org_member(org_id, 'admin') or (public.is_org_member(org_id, 'member') and created_by = auth.uid()));

drop policy if exists "views_delete" on public.saved_views;
create policy "views_delete" on public.saved_views
  for delete using (public.is_org_member(org_id, 'admin') or (public.is_org_member(org_id, 'member') and created_by = auth.uid()));

-- activity_log, attachments & pdf versions
drop policy if exists "activity_select" on public.activity_log;
create policy "activity_select" on public.activity_log
  for select using (public.is_org_member(org_id, 'viewer'));

drop policy if exists "attach_select" on public.invoice_attachments;
create policy "attach_select" on public.invoice_attachments
  for select using (public.is_org_member(org_id, 'viewer'));

drop policy if exists "attach_insert" on public.invoice_attachments;
create policy "attach_insert" on public.invoice_attachments
  for insert with check (public.is_org_member(org_id, 'member'));

drop policy if exists "attach_delete" on public.invoice_attachments;
create policy "attach_delete" on public.invoice_attachments
  for delete using (public.is_org_member(org_id, 'admin'));

drop policy if exists "pdfver_select" on public.invoice_pdf_versions;
create policy "pdfver_select" on public.invoice_pdf_versions
  for select using (public.is_org_member(org_id, 'viewer'));

drop policy if exists "pdfver_insert" on public.invoice_pdf_versions;
create policy "pdfver_insert" on public.invoice_pdf_versions
  for insert with check (public.is_org_member(org_id, 'member'));

-- Private Storage buckets & idempotent policies
insert into storage.buckets (id, name, public)
values ('org-assets', 'org-assets', false),
       ('invoice-pdfs', 'invoice-pdfs', false),
       ('invoice-attachments', 'invoice-attachments', false)
on conflict (id) do nothing;

drop policy if exists "storage_org_read" on storage.objects;
create policy "storage_org_read" on storage.objects
  for select using (
    bucket_id in ('org-assets', 'invoice-pdfs', 'invoice-attachments')
    and public.try_parse_uuid((storage.foldername(name))[1]) is not null
    and public.is_org_member(public.try_parse_uuid((storage.foldername(name))[1]), 'viewer')
  );

drop policy if exists "storage_org_write" on storage.objects;
create policy "storage_org_write" on storage.objects
  for insert with check (
    bucket_id in ('org-assets', 'invoice-pdfs', 'invoice-attachments')
    and public.try_parse_uuid((storage.foldername(name))[1]) is not null
    and public.is_org_member(public.try_parse_uuid((storage.foldername(name))[1]), 'member')
  );

drop policy if exists "storage_org_delete" on storage.objects;
create policy "storage_org_delete" on storage.objects
  for delete using (
    bucket_id in ('org-assets', 'invoice-attachments')
    and public.try_parse_uuid((storage.foldername(name))[1]) is not null
    and public.is_org_member(public.try_parse_uuid((storage.foldername(name))[1]), 'admin')
  );
