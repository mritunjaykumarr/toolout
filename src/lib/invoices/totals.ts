export interface InvoiceLineInput {
  id?: string;
  description: string;
  hsn_sac?: string;
  quantity: number;
  rate: number;
  tax_rate?: number;
}

export interface TaxBreakdownRow {
  tax_rate: number;
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  total_tax: number;
}

export interface ComputedInvoiceTotals {
  subtotal: number;
  taxAmount: number;
  discount: number;
  total: number;
  taxBreakdown: TaxBreakdownRow[];
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function makeDraftInvoiceNumber(): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()
      : Math.random().toString(36).slice(2, 10).toUpperCase().padEnd(8, '0');
  return `DRF-${rand}`;
}

/**
 * Shared server-parity invoice totals + GST breakdown calculator.
 * Mirrors `public.recompute_invoice_totals` in Migration 001.
 */
export function computeInvoiceTotals(
  items: InvoiceLineInput[],
  options?: {
    discount?: number;
    fallbackTaxRate?: number;
    businessStateCode?: string;
    placeOfSupply?: string;
    clientStateCode?: string;
  }
): ComputedInvoiceTotals {
  const discount = Math.max(0, Number(options?.discount || 0));
  const fallbackTax = Math.max(0, Number(options?.fallbackTaxRate || 0));
  const bpState = (options?.businessStateCode || '').trim().toUpperCase();
  const pos = (options?.placeOfSupply || options?.clientStateCode || '').trim().toUpperCase();
  const isInterstate = Boolean(bpState && pos && bpState !== pos);

  const byRate = new Map<number, { taxable: number; taxSum: number }>();
  let subtotal = 0;
  let taxAmount = 0;

  for (const item of items) {
    const qty = Math.max(0, Number(item.quantity || 0));
    const rate = Math.max(0, Number(item.rate || 0));
    const itemTaxRate = item.tax_rate !== undefined ? Math.max(0, Number(item.tax_rate || 0)) : fallbackTax;
    const lineTotal = round2(qty * rate);
    const lineTax = round2((lineTotal * itemTaxRate) / 100);

    subtotal = round2(subtotal + lineTotal);
    taxAmount = round2(taxAmount + lineTax);

    const prev = byRate.get(itemTaxRate) || { taxable: 0, taxSum: 0 };
    byRate.set(itemTaxRate, {
      taxable: round2(prev.taxable + lineTotal),
      taxSum: round2(prev.taxSum + lineTax),
    });
  }

  const taxBreakdown: TaxBreakdownRow[] = Array.from(byRate.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([tax_rate, vals]) => {
      const half = round2(vals.taxSum / 2);
      return {
        tax_rate,
        taxable: vals.taxable,
        cgst: isInterstate ? 0 : half,
        sgst: isInterstate ? 0 : round2(vals.taxSum - half),
        igst: isInterstate ? vals.taxSum : 0,
        total_tax: vals.taxSum,
      };
    });

  const total = Math.max(0, round2(subtotal + taxAmount - discount));

  return { subtotal, taxAmount, discount, total, taxBreakdown };
}

export function currencySymbol(currency: string): string {
  const map: Record<string, string> = {
    INR: '₹',
    USD: '$',
    EUR: '€',
    GBP: '£',
    AUD: 'A$',
    CAD: 'C$',
  };
  return map[currency?.toUpperCase()] || currency || '₹';
}

export function formatMoney(amount: number, currency = 'INR'): string {
  const num = Number(amount || 0);
  const code = currency.length === 3 ? currency.toUpperCase() : undefined;
  const locale = code === 'INR' || currency === '₹' ? 'en-IN' : 'en-US';
  if (code) {
    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: code,
        maximumFractionDigits: 2,
      }).format(num);
    } catch {
      // Fallback below
    }
  }
  return `${currencySymbol(currency)}${new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num)}`;
}

export type DatePreset =
  | 'today'
  | 'this_week'
  | 'this_month'
  | 'last_month'
  | 'this_quarter'
  | 'this_fy'
  | 'last_fy'
  | 'custom';

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDatePresetRange(
  preset: DatePreset,
  fyStartMonth = 4,
  now = new Date()
): { from?: string; to?: string } {
  const y = now.getFullYear();
  const m = now.getMonth(); // 0-based

  switch (preset) {
    case 'today': {
      const t = toIsoDate(now);
      return { from: t, to: t };
    }
    case 'this_week': {
      const day = now.getDay();
      const diffToMon = (day + 6) % 7;
      const start = new Date(y, m, now.getDate() - diffToMon);
      const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
      return { from: toIsoDate(start), to: toIsoDate(end) };
    }
    case 'this_month': {
      return {
        from: toIsoDate(new Date(y, m, 1)),
        to: toIsoDate(new Date(y, m + 1, 0)),
      };
    }
    case 'last_month': {
      return {
        from: toIsoDate(new Date(y, m - 1, 1)),
        to: toIsoDate(new Date(y, m, 0)),
      };
    }
    case 'this_quarter': {
      const qStart = Math.floor(m / 3) * 3;
      return {
        from: toIsoDate(new Date(y, qStart, 1)),
        to: toIsoDate(new Date(y, qStart + 3, 0)),
      };
    }
    case 'this_fy': {
      const fy0 = Math.max(1, Math.min(12, fyStartMonth)) - 1;
      const fyStartYear = m >= fy0 ? y : y - 1;
      return {
        from: toIsoDate(new Date(fyStartYear, fy0, 1)),
        to: toIsoDate(new Date(fyStartYear + 1, fy0, 0)),
      };
    }
    case 'last_fy': {
      const fy0 = Math.max(1, Math.min(12, fyStartMonth)) - 1;
      const fyStartYear = (m >= fy0 ? y : y - 1) - 1;
      return {
        from: toIsoDate(new Date(fyStartYear, fy0, 1)),
        to: toIsoDate(new Date(fyStartYear + 1, fy0, 0)),
      };
    }
    default:
      return {};
  }
}
