"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw, Trash2 } from "lucide-react";
import { useOrg } from "@/components/OrgProvider";
import { formatMoney } from "@/lib/invoices/totals";

interface TrashedRow {
  id: string;
  invoice_number: string;
  status: string;
  client_name_cache: string;
  currency: string;
  total: number;
  deleted_at: string;
}

export default function InvoiceTrashPage() {
  const { activeOrg, isAdmin } = useOrg();
  const [rows, setRows] = useState<TrashedRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!activeOrg) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase.rpc("search_invoices", {
        p_org_id: activeOrg.id,
        p_query: "",
        p_filters: { only_trashed: true, include_archived: true },
        p_limit: 50,
      });
      if (error) setErr(error.message);
      setRows(((data as any)?.items as TrashedRow[]) || []);
    } finally {
      setLoading(false);
    }
  }, [activeOrg]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRestore = async (id: string) => {
    if (!isAdmin) return;
    const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.from("invoices").update({ deleted_at: null }).eq("id", id);
    if (error) setErr(error.message);
    else await load();
  };

  const handlePermanentDelete = async (id: string) => {
    if (!isAdmin) return;
    setErr(null);
    const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.from("invoices").delete().eq("id", id);
    if (error) setErr(error.message);
    else await load();
  };

  return (
    <section className="safe-container py-8 sm:py-10 max-w-5xl mx-auto space-y-6">
      <div className="space-y-1">
        <Link href="/invoices" className="inline-flex items-center gap-1 text-xs text-text-3 hover:text-text">
          <ArrowLeft size={13} /> Back to Invoices
        </Link>
        <h1 className="text-3xl sm:text-4xl font-normal text-text" style={{ fontFamily: "var(--font-serif)" }}>
          Trash (30-Day Draft Retention)
        </h1>
        <p className="text-xs text-text-3">
          Draft invoices in Trash are automatically purged after 30 days. Issued invoices are audit-locked (use Void instead).
        </p>
      </div>

      {err && <div className="rounded-xl border border-danger bg-danger-soft px-4 py-3 text-xs text-danger">{err}</div>}

      <div className="rounded-2xl border-2 border-border bg-surface shadow-[var(--shadow-hard-card)] overflow-x-auto">
        {loading ? (
          <div className="p-8 text-xs text-text-3">Loading Trash...</div>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center text-sm text-text-3">Trash is empty.</div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border-soft bg-surface-2 text-[11px] uppercase text-text-3">
              <tr>
                <th className="p-3">Invoice #</th>
                <th className="p-3">Client</th>
                <th className="p-3">Status</th>
                <th className="p-3">Total</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-soft">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="p-3 font-mono font-semibold text-text">{r.invoice_number}</td>
                  <td className="p-3 text-text-2">{r.client_name_cache || "—"}</td>
                  <td className="p-3 uppercase text-text-3">{r.status}</td>
                  <td className="p-3 font-semibold text-text">{formatMoney(r.total, r.currency)}</td>
                  <td className="p-3 text-right space-x-2">
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleRestore(r.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-border-soft px-2.5 py-1 text-text hover:border-border"
                        >
                          <RotateCcw size={12} /> Restore
                        </button>
                        {r.status === "draft" && (
                          <button
                            type="button"
                            onClick={() => handlePermanentDelete(r.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-danger text-danger px-2.5 py-1"
                          >
                            <Trash2 size={12} /> Delete forever
                          </button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
