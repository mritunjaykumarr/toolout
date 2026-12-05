-- ============================================================================
-- Migration 004: Sync missing columns/defaults on pre-existing prototype tables
--                and harden recompute_invoice_totals against older schemas
-- ============================================================================

alter table public.business_profiles
  add column if not exists gstin text,
  add column if not exists state_code text,
  alter column created_by set default auth.uid(),
  alter column updated_by set default auth.uid();

alter table public.clients
  add column if not exists gstin text,
  add column if not exists state_code text,
  alter column created_by set default auth.uid(),
  alter column updated_by set default auth.uid();

alter table public.invoices
  add column if not exists place_of_supply text not null default '',
  add column if not exists gstin_snapshot jsonb,
  add column if not exists tax_breakdown jsonb not null default '[]'::jsonb,
  alter column invoice_number set default ('DRF-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  alter column created_by set default auth.uid(),
  alter column updated_by set default auth.uid();

alter table public.invoice_items
  add column if not exists position integer not null default 0,
  add column if not exists hsn_sac text not null default '',
  add column if not exists tax_rate numeric(6,2) not null default 0 check (tax_rate >= 0 and tax_rate <= 100),
  add column if not exists line_total numeric(14,2) generated always as (round(quantity * rate, 2)) stored,
  add column if not exists line_tax numeric(14,2) generated always as (round(round(quantity * rate, 2) * tax_rate / 100.0, 2)) stored,
  alter column created_by set default auth.uid(),
  alter column updated_by set default auth.uid();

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
    coalesce(sum(t.taxable), 0),
    coalesce(sum(t.tax_sum), 0),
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
      coalesce(tax_rate, 0) as tax_rate,
      sum(round(quantity * rate, 2)) as taxable,
      sum(round(round(quantity * rate, 2) * coalesce(tax_rate, 0) / 100.0, 2)) as tax_sum
    from public.invoice_items
    where invoice_id = p_invoice_id
    group by coalesce(tax_rate, 0)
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

drop function if exists public.next_invoice_number(uuid, date);

notify pgrst, 'reload schema';
