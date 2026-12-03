-- ============================================================================
-- Migration 002: Batched Search Sync, FTS Prefix+Bilingual, Lateral Rank,
--                Enum Filters, Row-Number Cursor & Draft-Only Purge
-- ============================================================================

set search_path to public, extensions;

-- 1. Bilingual ('simple' || 'english') + prefix matching on last word
create or replace function public.build_invoice_tsquery(p_query text)
returns tsquery
language plpgsql
stable
set search_path = public, extensions
as $$
declare
  v_clean text := trim(unaccent(coalesce(p_query, '')));
  v_tokens text[];
  v_last text;
  v_prefix_q tsquery := null;
  v_base_q tsquery := null;
  v_prior text;
begin
  if v_clean = '' then
    return null;
  end if;

  v_base_q := websearch_to_tsquery('simple', v_clean) || websearch_to_tsquery('english', v_clean);

  select array_agg(m[1]) into v_tokens
  from regexp_matches(v_clean, '[[:alnum:]]+', 'g') as m;

  if v_tokens is not null and array_length(v_tokens, 1) >= 1 then
    v_last := v_tokens[array_length(v_tokens, 1)];
    if array_length(v_tokens, 1) = 1 then
      v_prefix_q := to_tsquery('simple', v_last || ':*') || to_tsquery('english', v_last || ':*');
    else
      v_prior := array_to_string(v_tokens[1:array_length(v_tokens, 1) - 1], ' & ');
      v_prefix_q :=
        (to_tsquery('simple', v_prior) && to_tsquery('simple', v_last || ':*'))
        || (to_tsquery('english', v_prior) && to_tsquery('english', v_last || ':*'));
    end if;
  end if;

  return coalesce(v_base_q || v_prefix_q, v_base_q, v_prefix_q);
end;
$$;

-- 2. FTS vector builder
create or replace function public.compute_invoice_search_tsv(
  p_invoice_number text,
  p_client_name text,
  p_notes text,
  p_payment_ref text,
  p_items_summary text
)
returns tsvector
language sql
stable
set search_path = public, extensions
as $$
  select
    setweight(to_tsvector('simple', coalesce(p_invoice_number, '')), 'A') ||
    setweight(to_tsvector('simple', unaccent(coalesce(p_client_name, ''))), 'A') ||
    setweight(to_tsvector('english', unaccent(coalesce(p_items_summary, ''))), 'B') ||
    setweight(to_tsvector('simple', coalesce(p_payment_ref, '')), 'B') ||
    setweight(to_tsvector('english', unaccent(coalesce(p_notes, ''))), 'C');
$$;

create or replace function public.trg_invoices_sync_search()
returns trigger
language plpgsql
set search_path = public, extensions
as $$
declare
  v_cname text;
begin
  if new.client_id is not null and (tg_op = 'INSERT' or new.client_id is distinct from old.client_id or coalesce(new.client_name_cache, '') = '') then
    select name into v_cname from public.clients where id = new.client_id;
    new.client_name_cache := coalesce(v_cname, '');
  end if;

  new.search_tsv := public.compute_invoice_search_tsv(
    new.invoice_number,
    new.client_name_cache,
    new.notes,
    new.payment_reference,
    new.items_summary_text
  );
  return new;
end;
$$;

drop trigger if exists trg_invoices_search_biu on public.invoices;
create trigger trg_invoices_search_biu
  before insert or update of invoice_number, client_id, client_name_cache, notes, payment_reference, items_summary_text
  on public.invoices
  for each row execute function public.trg_invoices_sync_search();

-- 3. Statement-level batched triggers for invoice_items -> invoices.items_summary_text
create or replace function public.sync_invoices_items_summary(p_invoice_ids uuid[])
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if p_invoice_ids is null or coalesce(array_length(p_invoice_ids, 1), 0) = 0 then
    return;
  end if;

  perform set_config('app.syncing_search_cols', 'on', true);
  update public.invoices i
  set items_summary_text = coalesce((
    select string_agg(it.description, ' ' order by it.position, it.id)
    from public.invoice_items it
    where it.invoice_id = i.id
  ), '')
  where i.id = any(p_invoice_ids);
  perform set_config('app.syncing_search_cols', 'off', true);
end;
$$;

revoke all on function public.sync_invoices_items_summary(uuid[]) from public, anon, authenticated;

create or replace function public.trg_items_sync_ins_stmt()
returns trigger language plpgsql security definer set search_path = public, extensions as $$
declare v_ids uuid[];
begin
  select array_agg(distinct invoice_id) into v_ids from new_rows;
  perform public.sync_invoices_items_summary(v_ids);
  return null;
end; $$;

create or replace function public.trg_items_sync_upd_stmt()
returns trigger language plpgsql security definer set search_path = public, extensions as $$
declare v_ids uuid[];
begin
  select array_agg(distinct id) into v_ids
  from (
    select n.invoice_id as id
    from new_rows n
    join old_rows o on o.id = n.id
    where n.description is distinct from o.description
       or n.position is distinct from o.position
       or n.invoice_id is distinct from o.invoice_id
    union
    select o.invoice_id as id
    from old_rows o
    join new_rows n on n.id = o.id
    where n.invoice_id is distinct from o.invoice_id
  ) u;
  perform public.sync_invoices_items_summary(v_ids);
  return null;
end; $$;

create or replace function public.trg_items_sync_del_stmt()
returns trigger language plpgsql security definer set search_path = public, extensions as $$
declare v_ids uuid[];
begin
  select array_agg(distinct invoice_id) into v_ids from old_rows;
  perform public.sync_invoices_items_summary(v_ids);
  return null;
end; $$;

-- Drop legacy row-level trigger before creating separate statement triggers
drop trigger if exists trg_items_sync_search on public.invoice_items;
drop trigger if exists trg_items_sync_ins on public.invoice_items;
drop trigger if exists trg_items_sync_upd on public.invoice_items;
drop trigger if exists trg_items_sync_del on public.invoice_items;

create trigger trg_items_sync_ins
  after insert on public.invoice_items
  referencing new table as new_rows
  for each statement execute function public.trg_items_sync_ins_stmt();

create trigger trg_items_sync_upd
  after update on public.invoice_items
  referencing old table as old_rows new table as new_rows
  for each statement execute function public.trg_items_sync_upd_stmt();

create trigger trg_items_sync_del
  after delete on public.invoice_items
  referencing old table as old_rows
  for each statement execute function public.trg_items_sync_del_stmt();

-- Client rename -> safe search-column sync (only updates client_name_cache & search_tsv)
create or replace function public.trg_clients_sync_invoice_name()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if new.name is distinct from old.name then
    perform set_config('app.syncing_search_cols', 'on', true);
    update public.invoices set client_name_cache = new.name where client_id = new.id;
    perform set_config('app.syncing_search_cols', 'off', true);
  end if;
  return null;
end;
$$;

drop trigger if exists trg_clients_sync_name on public.clients;
create trigger trg_clients_sync_name
  after update of name on public.clients
  for each row execute function public.trg_clients_sync_invoice_name();

-- 4. Indexes (FTS, trigram, and matching ASC/DESC composite cursor indexes)
create index if not exists idx_invoices_search_tsv on public.invoices using gin (search_tsv);
create index if not exists idx_invoices_number_trgm on public.invoices using gin (invoice_number gin_trgm_ops);
create index if not exists idx_invoices_client_cache_trgm on public.invoices using gin (client_name_cache gin_trgm_ops);
create index if not exists idx_clients_name_trgm on public.clients using gin (name gin_trgm_ops);

create index if not exists idx_invoices_org_issue_desc on public.invoices (org_id, issue_date desc, id desc);
create index if not exists idx_invoices_org_issue_asc  on public.invoices (org_id, issue_date asc, id asc);
create index if not exists idx_invoices_org_due_desc   on public.invoices (org_id, coalesce(due_date, '0001-01-01'::date) desc, id desc);
create index if not exists idx_invoices_org_due_asc    on public.invoices (org_id, coalesce(due_date, '9999-12-31'::date) asc, id asc);
create index if not exists idx_invoices_org_total_desc on public.invoices (org_id, total desc, id desc);
create index if not exists idx_invoices_org_total_asc  on public.invoices (org_id, total asc, id asc);
create index if not exists idx_invoices_org_cname_asc  on public.invoices (org_id, client_name_cache asc, id asc);
create index if not exists idx_invoices_org_cname_desc on public.invoices (org_id, client_name_cache desc, id desc);
create index if not exists idx_invoices_org_num_desc   on public.invoices (org_id, invoice_number desc, id desc);
create index if not exists idx_invoices_org_num_asc    on public.invoices (org_id, invoice_number asc, id asc);
create index if not exists idx_invoices_org_upd_desc   on public.invoices (org_id, updated_at desc, id desc);
create index if not exists idx_invoices_org_upd_asc    on public.invoices (org_id, updated_at asc, id asc);
create index if not exists idx_invoices_org_status     on public.invoices (org_id, status, issue_date desc);
create index if not exists idx_invoices_org_client     on public.invoices (org_id, client_id, issue_date desc);
create index if not exists idx_invoices_org_due_raw    on public.invoices (org_id, due_date);
create index if not exists idx_invoices_trashed        on public.invoices (org_id, deleted_at) where deleted_at is not null;

-- 5. search_invoices RPC (SECURITY INVOKER, LATERAL rank_score, row_number cursor)
create or replace function public.search_invoices(
  p_org_id uuid,
  p_query text default '',
  p_filters jsonb default '{}'::jsonb,
  p_sort jsonb default null,
  p_cursor jsonb default null,
  p_limit int default 25
)
returns jsonb
language plpgsql
stable
security invoker
set search_path = public, extensions
as $$
declare
  v_q text := trim(coalesce(p_query, ''));
  v_amt_clean text;
  v_amt_op text := null;
  v_amt_lo numeric := null;
  v_amt_hi numeric := null;
  v_amt_swap numeric;
  v_tsq tsquery := null;
  v_sort_field text := lower(coalesce(
    nullif(trim(coalesce(p_sort->>'field', '')), ''),
    case when trim(coalesce(p_query, '')) <> '' then 'relevance' else 'issue_date' end
  ));
  v_sort_dir text := case when lower(coalesce(p_sort->>'dir', 'desc')) = 'asc' then 'asc' else 'desc' end;
  v_limit int := least(greatest(coalesce(p_limit, 25), 1), 100);
  v_total_count bigint := null;
  v_total_sum numeric := null;
  v_order_expr text;
  v_cursor_expr text;
  v_cursor_val_expr text := 'null';
  v_where_sql text;
  v_rows jsonb := '[]'::jsonb;
  v_next_cursor jsonb := null;
begin
  if v_q <> '' then
    v_amt_clean := regexp_replace(v_q, '[₹$€£,\s]', '', 'g');
    if v_amt_clean ~ '^>=[0-9]+(\.[0-9]+)?$' then
      v_amt_op := 'gte'; v_amt_lo := substring(v_amt_clean from 3)::numeric;
    elsif v_amt_clean ~ '^>[0-9]+(\.[0-9]+)?$' then
      v_amt_op := 'gt'; v_amt_lo := substring(v_amt_clean from 2)::numeric;
    elsif v_amt_clean ~ '^<=[0-9]+(\.[0-9]+)?$' then
      v_amt_op := 'lte'; v_amt_lo := substring(v_amt_clean from 3)::numeric;
    elsif v_amt_clean ~ '^<[0-9]+(\.[0-9]+)?$' then
      v_amt_op := 'lt'; v_amt_lo := substring(v_amt_clean from 2)::numeric;
    elsif v_amt_clean ~ '^[0-9]+(\.[0-9]+)?-[0-9]+(\.[0-9]+)?$' then
      v_amt_op := 'range_or_text';
      v_amt_lo := split_part(v_amt_clean, '-', 1)::numeric;
      v_amt_hi := split_part(v_amt_clean, '-', 2)::numeric;
      if v_amt_lo > v_amt_hi then
        v_amt_swap := v_amt_lo; v_amt_lo := v_amt_hi; v_amt_hi := v_amt_swap;
      end if;
    elsif v_amt_clean ~ '^[0-9]+(\.[0-9]+)?$' then
      v_amt_op := 'eq_or_text';
      v_amt_lo := v_amt_clean::numeric;
    end if;

    if v_amt_op is null or v_amt_op in ('eq_or_text', 'range_or_text') then
      v_tsq := public.build_invoice_tsquery(v_q);
    end if;
  end if;

  if v_sort_field = 'relevance' and v_q <> '' then
    v_order_expr := format('r.rank_score %s, i.id %s', v_sort_dir, v_sort_dir);
    v_cursor_val_expr := 'r.rank_score::text';
    v_cursor_expr := format('(r.rank_score, i.id) %s (($8->>''val'')::real, ($8->>''id'')::uuid)', case when v_sort_dir = 'asc' then '>' else '<' end);
  elsif v_sort_field = 'due_date' then
    if v_sort_dir = 'asc' then
      v_order_expr := 'coalesce(i.due_date, ''9999-12-31''::date) asc, i.id asc';
      v_cursor_val_expr := 'coalesce(i.due_date, ''9999-12-31''::date)::text';
      v_cursor_expr := '(coalesce(i.due_date, ''9999-12-31''::date), i.id) > (($8->>''val'')::date, ($8->>''id'')::uuid)';
    else
      v_order_expr := 'coalesce(i.due_date, ''0001-01-01''::date) desc, i.id desc';
      v_cursor_val_expr := 'coalesce(i.due_date, ''0001-01-01''::date)::text';
      v_cursor_expr := '(coalesce(i.due_date, ''0001-01-01''::date), i.id) < (($8->>''val'')::date, ($8->>''id'')::uuid)';
    end if;
  elsif v_sort_field = 'total' then
    v_order_expr := format('i.total %s, i.id %s', v_sort_dir, v_sort_dir);
    v_cursor_val_expr := 'i.total::text';
    v_cursor_expr := format('(i.total, i.id) %s (($8->>''val'')::numeric, ($8->>''id'')::uuid)', case when v_sort_dir = 'asc' then '>' else '<' end);
  elsif v_sort_field = 'client_name' then
    v_order_expr := format('i.client_name_cache %s, i.id %s', v_sort_dir, v_sort_dir);
    v_cursor_val_expr := 'i.client_name_cache';
    v_cursor_expr := format('(i.client_name_cache, i.id) %s (($8->>''val''), ($8->>''id'')::uuid)', case when v_sort_dir = 'asc' then '>' else '<' end);
  elsif v_sort_field = 'invoice_number' then
    v_order_expr := format('i.invoice_number %s, i.id %s', v_sort_dir, v_sort_dir);
    v_cursor_val_expr := 'i.invoice_number';
    v_cursor_expr := format('(i.invoice_number, i.id) %s (($8->>''val''), ($8->>''id'')::uuid)', case when v_sort_dir = 'asc' then '>' else '<' end);
  elsif v_sort_field = 'updated_at' then
    v_order_expr := format('i.updated_at %s, i.id %s', v_sort_dir, v_sort_dir);
    v_cursor_val_expr := 'i.updated_at::text';
    v_cursor_expr := format('(i.updated_at, i.id) %s (($8->>''val'')::timestamptz, ($8->>''id'')::uuid)', case when v_sort_dir = 'asc' then '>' else '<' end);
  else
    v_order_expr := format('i.issue_date %s, i.id %s', v_sort_dir, v_sort_dir);
    v_cursor_val_expr := 'i.issue_date::text';
    v_cursor_expr := format('(i.issue_date, i.id) %s (($8->>''val'')::date, ($8->>''id'')::uuid)', case when v_sort_dir = 'asc' then '>' else '<' end);
  end if;

  v_where_sql := $w$
    i.org_id = $1
    and (
      case when coalesce(($3->>'only_trashed')::boolean, false)
        then i.deleted_at is not null
        else i.deleted_at is null
      end
    )
    and (
      coalesce(($3->>'include_archived')::boolean, $2 <> '')
      or i.is_archived = false
    )
    and (
      not ($3 ? 'statuses')
      or jsonb_array_length($3->'statuses') = 0
      or i.status = any(array(select jsonb_array_elements_text($3->'statuses'))::public.invoice_status[])
    )
    and (
      not ($3 ? 'client_ids')
      or jsonb_array_length($3->'client_ids') = 0
      or i.client_id = any(array(select jsonb_array_elements_text($3->'client_ids'))::uuid[])
    )
    and (not ($3 ? 'issue_date_from') or i.issue_date >= ($3->>'issue_date_from')::date)
    and (not ($3 ? 'issue_date_to')   or i.issue_date <= ($3->>'issue_date_to')::date)
    and (not ($3 ? 'due_date_from')   or i.due_date   >= ($3->>'due_date_from')::date)
    and (not ($3 ? 'due_date_to')     or i.due_date   <= ($3->>'due_date_to')::date)
    and (not ($3 ? 'amount_min')      or i.total >= ($3->>'amount_min')::numeric)
    and (not ($3 ? 'amount_max')      or i.total <= ($3->>'amount_max')::numeric)
    and (not ($3 ? 'currency')        or i.currency = $3->>'currency')
    and (not ($3 ? 'created_by')      or i.created_by = ($3->>'created_by')::uuid)
    and (
      case $3->>'payment_state'
        when 'paid'   then i.status = 'paid'::public.invoice_status
        when 'unpaid' then i.status = any(array['draft','sent','viewed','overdue']::public.invoice_status[])
        else true
      end
    )
    and (
      not coalesce(($3->>'overdue_only')::boolean, false)
      or (i.status = any(array['sent','viewed','overdue']::public.invoice_status[]) and i.due_date < current_date)
    )
    and (
      not ($3 ? 'tag_id')
      or exists (
        select 1 from public.invoice_tags it
        where it.invoice_id = i.id and it.tag_id = ($3->>'tag_id')::uuid
      )
    )
    and (
      $2 = ''
      or ($4 = 'gt'    and i.total > $5)
      or ($4 = 'gte'   and i.total >= $5)
      or ($4 = 'lt'    and i.total < $5)
      or ($4 = 'lte'   and i.total <= $5)
      or ($4 = 'range_or_text' and (
            i.total between $5 and $6
            or i.search_tsv @@ $7
            or i.invoice_number % $2
            or i.invoice_number ilike '%' || $2 || '%'
         ))
      or ($4 = 'eq_or_text' and (
            i.total = $5
            or i.search_tsv @@ $7
            or i.invoice_number % $2
            or i.invoice_number ilike '%' || $2 || '%'
         ))
      or ($4 is null and (
            i.search_tsv @@ $7
            or i.invoice_number % $2
            or i.client_name_cache % $2
            or i.invoice_number ilike '%' || $2 || '%'
            or i.client_name_cache ilike '%' || $2 || '%'
         ))
    )
  $w$;

  if p_cursor is null then
    execute format('select count(*)::bigint, coalesce(sum(i.total), 0)::numeric from public.invoices i where %s', v_where_sql)
      into v_total_count, v_total_sum
      using p_org_id, v_q, p_filters, v_amt_op, v_amt_lo, v_amt_hi, v_tsq;
  end if;

  execute format(
    $q$
      with page_plus as (
        select
          i.id, i.invoice_number, i.status, i.issue_date, i.due_date, i.paid_at,
          i.currency, i.total, i.client_id, i.client_name_cache, i.is_archived,
          i.deleted_at, i.created_by, i.updated_at,
          r.rank_score,
          (%s) as cursor_val,
          row_number() over () as rn
        from public.invoices i
        cross join lateral (
          select (
            case
              when $2 = '' then 0::real
              when $4 in ('gt','gte','lt','lte') then 1::real
              else greatest(
                coalesce(ts_rank_cd(i.search_tsv, $7), 0),
                similarity(i.invoice_number, $2),
                similarity(i.client_name_cache, $2)
              )::real
            end
          ) as rank_score
        ) r
        where (%s)
          and ($8 is null or (%s))
        order by %s
        limit $9 + 1
      )
      select
        coalesce(
          (select jsonb_agg(to_jsonb(p) - 'cursor_val' - 'rn' order by p.rn)
           from page_plus p where p.rn <= $9),
          '[]'::jsonb
        ),
        (
          select case when (select count(*) from page_plus) > $9 then
            (select jsonb_build_object('id', l.id, 'val', l.cursor_val)
             from page_plus l where l.rn = $9)
          else null end
        )
    $q$,
    v_cursor_val_expr, v_where_sql, v_cursor_expr, v_order_expr
  )
  into v_rows, v_next_cursor
  using p_org_id, v_q, p_filters, v_amt_op, v_amt_lo, v_amt_hi, v_tsq, p_cursor, v_limit;

  return jsonb_build_object(
    'total_count', v_total_count,
    'total_sum', v_total_sum,
    'items', v_rows,
    'next_cursor', v_next_cursor
  );
end;
$$;

revoke all on function public.search_invoices(uuid, text, jsonb, jsonb, jsonb, int) from public, anon;
grant execute on function public.search_invoices(uuid, text, jsonb, jsonb, jsonb, int) to authenticated;

-- 6. Draft-only 30-day Trash purge (SQL deletes DB rows only & returns storage paths for Edge Function cleanup)
drop function if exists public.purge_expired_trashed_invoices();
create or replace function public.purge_expired_trashed_invoices()
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_deleted int := 0;
  v_paths text[];
begin
  select coalesce(array_agg(distinct path), '{}') into v_paths
  from (
    select ia.storage_path as path
    from public.invoice_attachments ia
    join public.invoices i on i.id = ia.invoice_id
    where i.status = 'draft' and i.deleted_at is not null and i.deleted_at < now() - interval '30 days'
  ) s;

  perform set_config('app.allow_retention_purge', 'on', true);
  delete from public.invoices
  where status = 'draft'
    and deleted_at is not null
    and deleted_at < now() - interval '30 days';
  get diagnostics v_deleted = row_count;
  perform set_config('app.allow_retention_purge', 'off', true);

  return jsonb_build_object(
    'deleted_count', v_deleted,
    'storage_paths', to_jsonb(v_paths)
  );
end;
$$;

revoke all on function public.purge_expired_trashed_invoices() from public, anon, authenticated;
grant execute on function public.purge_expired_trashed_invoices() to service_role;
