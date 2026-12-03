"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Plus, Building2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useOrg } from "@/components/OrgProvider";
import { formatMoney, makeDraftInvoiceNumber } from "@/lib/invoices/totals";

interface ClientDetail {
  id: string;
  org_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  gstin: string | null;
  state_code: string | null;
  notes: string | null;
}

interface ClientInvoice {
  id: string;
  invoice_number: string;
  status: string;
  issue_date: string;
  due_date: string | null;
  paid_at: string | null;
  currency: string;
  total: number;
}

export default function ClientDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { activeOrg, canEditDrafts } = useOrg();
  const [client, setClient] = useState<ClientDetail | null>(null);
  const [invoices, setInvoices] = useState<ClientInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const clientId = params?.id || "";

  const load = useCallback(async () => {
    if (!activeOrg || !clientId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = getSupabaseBrowserClient();
      const [cRes, iRes] = await Promise.all([
        supabase.from("clients").select("*").eq("id", clientId).eq("org_id", activeOrg.id).single(),
        supabase.rpc("search_invoices", {
          p_org_id: activeOrg.id,
          p_query: "",
          p_filters: { client_ids: [clientId], include_archived: true },
          p_sort: { field: "issue_date", dir: "desc" },
          p_limit: 100,
        }),
      ]);
      setClient((cRes.data as ClientDetail) || null);
      setInvoices(((iRes.data as any)?.items as ClientInvoice[]) || []);
    } finally {
      setLoading(false);
    }
  }, [activeOrg, clientId]);

  useEffect(() => {
    load();
  }, [load]);

  const stats = useMemo(() => {
    let totalBilled = 0;
    let outstanding = 0;
    let paidDaysSum = 0;
    let paidCount = 0;
    let lastDate = "";

    for (const inv of invoices) {
      if (inv.status !== "void") totalBilled += Number(inv.total || 0);
      if (inv.status === "sent" || inv.status === "viewed" || inv.status === "overdue") {
        outstanding += Number(inv.total || 0);
      }
      if (!lastDate || inv.issue_date > lastDate) lastDate = inv.issue_date;
      if (inv.status === "paid" && inv.paid_at && inv.issue_date) {
        const diffDays = Math.max(
          0,
          Math.round((new Date(inv.paid_at).getTime() - new Date(inv.issue_date).getTime()) / 86400000)
        );
        paidDaysSum += diffDays;
        paidCount++;
      }
    }

    return {
      totalBilled,
      outstanding,
      lastDate: lastDate || "—",
      avgDaysToPay: paidCount > 0 ? `${Math.round(paidDaysSum / paidCount)} days` : "—",
    };
  }, [invoices]);

  const handleNewInvoiceForClient = async () => {
    if (!activeOrg || !client || !canEditDrafts || creating) return;
    setCreating(true);
    try {
      const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = getSupabaseBrowserClient();
      const { data: inv, error } = await supabase
        .from("invoices")
        .insert({
          org_id: activeOrg.id,
          client_id: client.id,
          invoice_number: makeDraftInvoiceNumber(),
          currency: activeOrg.default_currency,
          place_of_supply: client.state_code || "",
          created_by: user?.id,
          updated_by: user?.id,
        })
        .select("id")
        .single();
      if (error || !inv) return;
      router.push(`/invoices/${inv.id}`);
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return <div className="safe-container py-12 max-w-5xl mx-auto text-sm text-text-3">Loading client...</div>;
  }

  if (!client || !activeOrg) {
    return (
      <section className="safe-container py-12 max-w-3xl mx-auto space-y-3">
        <Link href="/invoices" className="text-xs text-text-3 hover:text-text inline-flex items-center gap-1">
          <ArrowLeft size={13} /> Back to Invoices
        </Link>
        <p className="text-sm text-text-2">Client not found in this organization.</p>
      </section>
    );
  }

  return (
    <section className="safe-container py-8 sm:py-10 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <Link href="/invoices" className="inline-flex items-center gap-1 text-xs text-text-3 hover:text-text">
            <ArrowLeft size={13} /> Back to Invoices
          </Link>
          <h1 className="text-3xl sm:text-4xl font-normal text-text flex items-center gap-2.5" style={{ fontFamily: "var(--font-serif)" }}>
            <Building2 size={24} className="text-accent" />
            {client.name}
          </h1>
          <p className="text-xs text-text-3">
            {[client.email, client.phone, client.gstin ? `GSTIN: ${client.gstin}` : null].filter(Boolean).join(" · ") || "No contact details"}
          </p>
        </div>

        {canEditDrafts && (
          <button
            type="button"
            disabled={creating}
            onClick={handleNewInvoiceForClient}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent text-accent-text-on px-4 py-2.5 text-xs font-semibold border border-border shadow-[var(--shadow-hard-sm)]"
          >
            <Plus size={14} /> {creating ? "Creating..." : "New invoice for this client"}
          </button>
        )}
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border-2 border-border bg-surface p-4 shadow-[var(--shadow-hard-sm)]">
          <p className="text-[11px] uppercase font-bold text-text-3">Total Billed</p>
          <p className="text-xl font-bold text-text mt-1">{formatMoney(stats.totalBilled, activeOrg.default_currency)}</p>
        </div>
        <div className="rounded-2xl border-2 border-border bg-surface p-4 shadow-[var(--shadow-hard-sm)]">
          <p className="text-[11px] uppercase font-bold text-text-3">Outstanding</p>
          <p className="text-xl font-bold text-accent mt-1">{formatMoney(stats.outstanding, activeOrg.default_currency)}</p>
        </div>
        <div className="rounded-2xl border-2 border-border bg-surface p-4 shadow-[var(--shadow-hard-sm)]">
          <p className="text-[11px] uppercase font-bold text-text-3">Last Invoice</p>
          <p className="text-xl font-bold text-text mt-1">{stats.lastDate}</p>
        </div>
        <div className="rounded-2xl border-2 border-border bg-surface p-4 shadow-[var(--shadow-hard-sm)]">
          <p className="text-[11px] uppercase font-bold text-text-3">Avg Days to Pay</p>
          <p className="text-xl font-bold text-text mt-1">{stats.avgDaysToPay}</p>
        </div>
      </div>

      {/* Invoices List */}
      <div className="rounded-2xl border-2 border-border bg-surface shadow-[var(--shadow-hard-card)] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border-soft bg-surface-2 text-[11px] uppercase text-text-3">
            <tr>
              <th className="p-3">Invoice #</th>
              <th className="p-3">Status</th>
              <th className="p-3">Issue Date</th>
              <th className="p-3">Due Date</th>
              <th className="p-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-soft">
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-text-3">
                  No invoices yet for {client.name}.
                </td>
              </tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-surface-2/60">
                  <td className="p-3 font-mono font-semibold text-text">
                    <Link href={`/invoices/${inv.id}`} className="underline underline-offset-4 hover:text-accent">
                      {inv.invoice_number}
                    </Link>
                  </td>
                  <td className="p-3 uppercase font-semibold text-text-2">{inv.status}</td>
                  <td className="p-3 text-text-2">{inv.issue_date}</td>
                  <td className="p-3 text-text-3">{inv.due_date || "—"}</td>
                  <td className="p-3 text-right font-semibold text-text">{formatMoney(inv.total, inv.currency)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
