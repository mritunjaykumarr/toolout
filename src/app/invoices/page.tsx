"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Archive,
  Bookmark,
  CheckSquare,
  Download,
  FileSpreadsheet,
  Filter,
  FolderArchive,
  Plus,
  Search,
  Tag as TagIcon,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useOrg } from "@/components/OrgProvider";
import {
  formatMoney,
  getDatePresetRange,
  makeDraftInvoiceNumber,
  type DatePreset,
} from "@/lib/invoices/totals";
import { generateInvoicePdfBytes } from "@/lib/invoices/pdf";
import { buildZipBlob } from "@/lib/invoices/zip";

interface InvoiceSummaryRow {
  id: string;
  invoice_number: string;
  status: string;
  issue_date: string;
  due_date: string | null;
  paid_at: string | null;
  currency: string;
  total: number;
  client_id: string | null;
  client_name_cache: string;
  is_archived: boolean;
  updated_at: string;
}

interface SavedViewRow {
  id: string;
  name: string;
  filters: Record<string, any>;
  sort: { field: string; dir: string };
  is_shared: boolean;
  is_pinned: boolean;
  is_default: boolean;
}

interface TagRow {
  id: string;
  name: string;
  color: string;
}

interface ClientRow {
  id: string;
  name: string;
}

const ALL_STATUSES = ["draft", "sent", "viewed", "paid", "overdue", "void"] as const;

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    draft: "bg-surface-2 text-text-2 border-border-soft",
    sent: "bg-info-soft text-info border-info/30",
    viewed: "bg-accent-soft text-accent border-accent/30",
    paid: "bg-success-soft text-success border-success/30",
    overdue: "bg-danger-soft text-danger border-danger/30",
    void: "bg-surface-2 text-text-3 border-border-soft line-through",
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase border ${
        styles[status] || styles.draft
      }`}
    >
      {status}
    </span>
  );
}

function InvoicesWorkspaceInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const { activeOrg, activeRole, canEditDrafts, isAdmin, createOrganization, loading: orgLoading } =
    useOrg();

  // URL-synced query, filters & sort
  const [queryInput, setQueryInput] = useState(searchParams.get("q") || "");
  const [debouncedQuery, setDebouncedQuery] = useState(searchParams.get("q") || "");
  const [statuses, setStatuses] = useState<string[]>(
    searchParams.get("statuses")?.split(",").filter(Boolean) || []
  );
  const [clientIds, setClientIds] = useState<string[]>(
    searchParams.get("clients")?.split(",").filter(Boolean) || []
  );
  const [datePreset, setDatePreset] = useState<DatePreset>(
    (searchParams.get("preset") as DatePreset) || "custom"
  );
  const [issueFrom, setIssueFrom] = useState(searchParams.get("from") || "");
  const [issueTo, setIssueTo] = useState(searchParams.get("to") || "");
  const [amountMin, setAmountMin] = useState(searchParams.get("min") || "");
  const [amountMax, setAmountMax] = useState(searchParams.get("max") || "");
  const [tagId, setTagId] = useState(searchParams.get("tag") || "");
  const [paymentState, setPaymentState] = useState(searchParams.get("pay") || "");
  const [overdueOnly, setOverdueOnly] = useState(searchParams.get("overdue") === "1");
  const [includeArchived, setIncludeArchived] = useState(searchParams.get("archived") === "1");
  const [sortField, setSortField] = useState(searchParams.get("sort") || "issue_date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">(
    searchParams.get("dir") === "asc" ? "asc" : "desc"
  );

  // Results & pagination
  const [rows, setRows] = useState<InvoiceSummaryRow[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [totalSum, setTotalSum] = useState<number>(0);
  const [nextCursor, setNextCursor] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Reference data
  const [views, setViews] = useState<SavedViewRow[]>([]);
  const [tags, setTags] = useState<TagRow[]>([]);
  const [clients, setClients] = useState<ClientRow[]>([]);

  // Selection & modals
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [newOrgName, setNewOrgName] = useState("");
  const [showSaveView, setShowSaveView] = useState(false);
  const [viewName, setViewName] = useState("");
  const [viewShared, setViewShared] = useState(true);
  const [viewPinned, setViewPinned] = useState(true);
  const [showNewInvoice, setShowNewInvoice] = useState(false);
  const [draftClientName, setDraftClientName] = useState("");
  const [draftItemDesc, setDraftItemDesc] = useState("Consulting Services");
  const [draftItemQty, setDraftItemQty] = useState("1");
  const [draftItemRate, setDraftItemRate] = useState("5000");
  const [draftItemTax, setDraftItemTax] = useState("18");
  const [err, setErr] = useState<string | null>(null);

  // Debounce search box (< 300ms)
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(queryInput), 200);
    return () => clearTimeout(t);
  }, [queryInput]);

  // Reflect filters into URL cleanly
  useEffect(() => {
    const p = new URLSearchParams();
    if (debouncedQuery.trim()) p.set("q", debouncedQuery.trim());
    if (statuses.length) p.set("statuses", statuses.join(","));
    if (clientIds.length) p.set("clients", clientIds.join(","));
    if (datePreset !== "custom") p.set("preset", datePreset);
    if (issueFrom) p.set("from", issueFrom);
    if (issueTo) p.set("to", issueTo);
    if (amountMin) p.set("min", amountMin);
    if (amountMax) p.set("max", amountMax);
    if (tagId) p.set("tag", tagId);
    if (paymentState) p.set("pay", paymentState);
    if (overdueOnly) p.set("overdue", "1");
    if (includeArchived) p.set("archived", "1");
    if (sortField !== "issue_date") p.set("sort", sortField);
    if (sortDir !== "desc") p.set("dir", sortDir);
    const qs = p.toString();
    router.replace(qs ? `/invoices?${qs}` : "/invoices", { scroll: false });
  }, [
    debouncedQuery,
    statuses,
    clientIds,
    datePreset,
    issueFrom,
    issueTo,
    amountMin,
    amountMax,
    tagId,
    paymentState,
    overdueOnly,
    includeArchived,
    sortField,
    sortDir,
    router,
  ]);

  const activeFiltersPayload = useMemo(() => {
    const f: Record<string, any> = {};
    if (statuses.length) f.statuses = statuses;
    if (clientIds.length) f.client_ids = clientIds;
    if (issueFrom) f.issue_date_from = issueFrom;
    if (issueTo) f.issue_date_to = issueTo;
    if (amountMin) f.amount_min = Number(amountMin);
    if (amountMax) f.amount_max = Number(amountMax);
    if (tagId) f.tag_id = tagId;
    if (paymentState) f.payment_state = paymentState;
    if (overdueOnly) f.overdue_only = true;
    if (includeArchived) f.include_archived = true;
    return f;
  }, [
    statuses,
    clientIds,
    issueFrom,
    issueTo,
    amountMin,
    amountMax,
    tagId,
    paymentState,
    overdueOnly,
    includeArchived,
  ]);

  // Load saved views, tags, clients for activeOrg
  const loadMeta = useCallback(async () => {
    if (!activeOrg) return;
    const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
    const supabase = getSupabaseBrowserClient();
    const [vRes, tRes, cRes] = await Promise.all([
      supabase.from("saved_views").select("*").eq("org_id", activeOrg.id).order("is_default", { ascending: false }),
      supabase.from("tags").select("id, name, color").eq("org_id", activeOrg.id).order("name"),
      supabase.from("clients").select("id, name").eq("org_id", activeOrg.id).order("name").limit(100),
    ]);
    setViews((vRes.data as SavedViewRow[]) || []);
    setTags((tRes.data as TagRow[]) || []);
    setClients((cRes.data as ClientRow[]) || []);
  }, [activeOrg]);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  // Search first page via search_invoices RPC
  const fetchPage = useCallback(
    async (cursor: any = null) => {
      if (!activeOrg) return;
      if (cursor) setLoadingMore(true);
      else setLoading(true);
      setErr(null);
      try {
        const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
        const supabase = getSupabaseBrowserClient();
        const sortPayload =
          debouncedQuery.trim() && sortField === "issue_date"
            ? null // let RPC default to relevance when searching
            : { field: sortField, dir: sortDir };

        const { data, error } = await supabase.rpc("search_invoices", {
          p_org_id: activeOrg.id,
          p_query: debouncedQuery,
          p_filters: activeFiltersPayload,
          p_sort: sortPayload,
          p_cursor: cursor,
          p_limit: 25,
        });
        if (error) throw error;
        const payload = data as {
          total_count: number | null;
          total_sum: number | null;
          items: InvoiceSummaryRow[];
          next_cursor: any;
        };
        if (cursor) {
          setRows((prev) => [...prev, ...(payload.items || [])]);
        } else {
          setRows(payload.items || []);
          setTotalCount(payload.total_count ?? 0);
          setTotalSum(Number(payload.total_sum ?? 0));
          setSelectedIds(new Set());
        }
        setNextCursor(payload.next_cursor || null);
      } catch (e: any) {
        setErr(e?.message || "Failed to load invoices");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [activeOrg, debouncedQuery, activeFiltersPayload, sortField, sortDir]
  );

  useEffect(() => {
    fetchPage(null);
  }, [fetchPage]);

  const applyPreset = (preset: DatePreset) => {
    setDatePreset(preset);
    if (preset === "custom") return;
    const range = getDatePresetRange(preset, activeOrg?.financial_year_start_month || 4);
    setIssueFrom(range.from || "");
    setIssueTo(range.to || "");
  };

  const applySavedView = (v: SavedViewRow) => {
    const f = v.filters || {};
    setStatuses(Array.isArray(f.statuses) ? f.statuses : []);
    setClientIds(Array.isArray(f.client_ids) ? f.client_ids : []);
    setTagId(f.tag_id || "");
    setPaymentState(f.payment_state || "");
    setOverdueOnly(Boolean(f.overdue_only));
    setIncludeArchived(Boolean(f.include_archived));
    setAmountMin(f.amount_min ? String(f.amount_min) : "");
    setAmountMax(f.amount_max ? String(f.amount_max) : "");
    if (f.date_preset) {
      applyPreset(f.date_preset as DatePreset);
    } else {
      setDatePreset("custom");
      setIssueFrom(f.issue_date_from || "");
      setIssueTo(f.issue_date_to || "");
    }
    if (v.sort?.field) setSortField(v.sort.field);
    if (v.sort?.dir) setSortDir(v.sort.dir === "asc" ? "asc" : "desc");
  };

  const clearFilters = () => {
    setQueryInput("");
    setDebouncedQuery("");
    setStatuses([]);
    setClientIds([]);
    setDatePreset("custom");
    setIssueFrom("");
    setIssueTo("");
    setAmountMin("");
    setAmountMax("");
    setTagId("");
    setPaymentState("");
    setOverdueOnly(false);
    setIncludeArchived(false);
    setSortField("issue_date");
    setSortDir("desc");
  };

  const handleSaveView = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrg || !viewName.trim()) return;
    const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.from("saved_views").insert({
      org_id: activeOrg.id,
      name: viewName.trim(),
      filters: { ...activeFiltersPayload, ...(datePreset !== "custom" ? { date_preset: datePreset } : {}) },
      sort: { field: sortField, dir: sortDir },
      is_shared: viewShared,
      is_pinned: viewPinned,
      created_by: user?.id,
      updated_by: user?.id,
    });
    if (error) setErr(error.message);
    else {
      setViewName("");
      setShowSaveView(false);
      await loadMeta();
    }
  };

  const handleCreateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrg || !canEditDrafts) return;
    setErr(null);
    const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
    const supabase = getSupabaseBrowserClient();

    let clientId: string | null = null;
    if (draftClientName.trim()) {
      const existing = clients.find(
        (c) => c.name.toLowerCase() === draftClientName.trim().toLowerCase()
      );
      if (existing) {
        clientId = existing.id;
      } else {
        const { data: newCl, error: clErr } = await supabase
          .from("clients")
          .insert({
            org_id: activeOrg.id,
            name: draftClientName.trim(),
            created_by: user?.id,
            updated_by: user?.id,
          })
          .select("id")
          .single();
        if (clErr) {
          setErr(clErr.message);
          return;
        }
        clientId = newCl.id;
      }
    }

    const { data: inv, error: invErr } = await supabase
      .from("invoices")
      .insert({
        org_id: activeOrg.id,
        client_id: clientId,
        invoice_number: makeDraftInvoiceNumber(),
        currency: activeOrg.default_currency,
        created_by: user?.id,
        updated_by: user?.id,
      })
      .select("id")
      .single();

    if (invErr || !inv) {
      setErr(invErr?.message || "Could not create invoice");
      return;
    }

    await supabase.from("invoice_items").insert({
      org_id: activeOrg.id,
      invoice_id: inv.id,
      description: draftItemDesc.trim() || "Services",
      quantity: Number(draftItemQty || 1),
      rate: Number(draftItemRate || 0),
      tax_rate: Number(draftItemTax || 0),
      created_by: user?.id,
      updated_by: user?.id,
    });

    router.push(`/invoices/${inv.id}`);
  };

  // Bulk Actions
  const bulkMarkPaid = async () => {
    if (!activeOrg || !isAdmin || selectedIds.size === 0) return;
    setBulkBusy(true);
    try {
      const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase
        .from("invoices")
        .update({ status: "paid", paid_at: new Date().toISOString() })
        .in("id", Array.from(selectedIds));
      if (error) setErr(error.message);
      else await fetchPage(null);
    } finally {
      setBulkBusy(false);
    }
  };

  const bulkAddTag = async (targetTagId: string) => {
    if (!activeOrg || !canEditDrafts || selectedIds.size === 0 || !targetTagId) return;
    setBulkBusy(true);
    try {
      const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = getSupabaseBrowserClient();
      const payload = Array.from(selectedIds).map((invId) => ({
        org_id: activeOrg.id,
        invoice_id: invId,
        tag_id: targetTagId,
        created_by: user?.id,
      }));
      await supabase.from("invoice_tags").upsert(payload, { onConflict: "invoice_id,tag_id" });
      await fetchPage(null);
    } finally {
      setBulkBusy(false);
    }
  };

  const bulkDownloadZip = async () => {
    if (!activeOrg || selectedIds.size === 0) return;
    setBulkBusy(true);
    try {
      const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = getSupabaseBrowserClient();
      const ids = Array.from(selectedIds);
      const [{ data: invList }, { data: itemList }] = await Promise.all([
        supabase.from("invoices").select("*").in("id", ids),
        supabase.from("invoice_items").select("*").in("invoice_id", ids).order("position"),
      ]);

      const files: { name: string; data: Uint8Array }[] = [];
      for (const inv of invList || []) {
        const items = (itemList || []).filter((it: any) => it.invoice_id === inv.id);
        const bytes = await generateInvoicePdfBytes({
          invoiceNumber: inv.invoice_number,
          issueDate: inv.issue_date,
          dueDate: inv.due_date,
          currency: inv.currency,
          fromName: activeOrg.name,
          clientName: inv.client_name_cache || "Client",
          placeOfSupply: inv.place_of_supply,
          items,
          discount: Number(inv.discount || 0),
          subtotal: Number(inv.subtotal || 0),
          taxAmount: Number(inv.tax_amount || 0),
          total: Number(inv.total || 0),
          notes: inv.notes,
          status: inv.status,
        });
        files.push({
          name: `${inv.invoice_number.replace(/[^a-zA-Z0-9._-]/g, "_")}.pdf`,
          data: bytes,
        });
      }

      const zipBlob = buildZipBlob(files);
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${activeOrg.invoice_prefix}-invoices.zip`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setBulkBusy(false);
    }
  };

  const exportCsv = async () => {
    if (!activeOrg) return;
    setBulkBusy(true);
    try {
      const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = getSupabaseBrowserClient();
      const { data } = await supabase.rpc("search_invoices", {
        p_org_id: activeOrg.id,
        p_query: debouncedQuery,
        p_filters: activeFiltersPayload,
        p_sort: { field: sortField, dir: sortDir },
        p_limit: 100,
      });
      const exportRows: InvoiceSummaryRow[] =
        selectedIds.size > 0
          ? rows.filter((r) => selectedIds.has(r.id))
          : (data as any)?.items || rows;

      const header = ["Invoice Number", "Client", "Status", "Issue Date", "Due Date", "Currency", "Total"];
      const csvLines = [
        header.join(","),
        ...exportRows.map((r) =>
          [
            `"${r.invoice_number.replace(/"/g, '""')}"`,
            `"${(r.client_name_cache || "").replace(/"/g, '""')}"`,
            r.status,
            r.issue_date,
            r.due_date || "",
            r.currency,
            r.total,
          ].join(",")
        ),
      ];
      const blob = new Blob(["\uFEFF" + csvLines.join("\r\n")], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${activeOrg.invoice_prefix}-invoices.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setBulkBusy(false);
    }
  };

  if (authLoading || orgLoading) {
    return (
      <section className="safe-container py-12 max-w-6xl mx-auto space-y-4">
        <div className="h-10 w-64 rounded-xl bg-surface-2 animate-pulse" />
        <div className="h-64 rounded-2xl bg-surface-2 animate-pulse" />
      </section>
    );
  }

  if (!user) {
    return (
      <section className="safe-container py-16 max-w-xl mx-auto text-center space-y-4">
        <h1 className="text-3xl font-normal text-text" style={{ fontFamily: "var(--font-serif)" }}>
          Organization Invoices Workspace
        </h1>
        <p className="text-sm text-text-2">
          Sign in to manage team invoices, client histories, GST snapshots, and saved views. Or use the{" "}
          <Link href="/tools/invoice-generator" className="underline text-accent">
            guest PDF invoice generator
          </Link>
          .
        </p>
        <Link
          href="/login?next=/invoices"
          className="inline-flex rounded-xl bg-accent text-accent-text-on px-5 py-2.5 text-sm font-semibold border border-border shadow-[var(--shadow-hard-sm)]"
        >
          Sign in to Continue
        </Link>
      </section>
    );
  }

  if (!activeOrg) {
    return (
      <section className="safe-container py-16 max-w-lg mx-auto">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newOrgName.trim()) return;
            await createOrganization({ name: newOrgName.trim() });
          }}
          className="rounded-2xl border-2 border-border bg-surface p-6 sm:p-8 shadow-[var(--shadow-hard-card)] space-y-4"
        >
          <h1 className="text-3xl font-normal text-text" style={{ fontFamily: "var(--font-serif)" }}>
            Set up your Invoice Workspace
          </h1>
          <p className="text-sm text-text-2">
            Enter your business or freelance name to start creating and tracking invoices.
          </p>
          <input
            type="text"
            required
            placeholder="e.g. Apex Digital Studio"
            value={newOrgName}
            onChange={(e) => setNewOrgName(e.target.value)}
            className="w-full rounded-xl border border-border-soft bg-input px-4 py-2.5 text-sm text-text"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-accent text-accent-text-on px-4 py-2.5 text-sm font-semibold border border-border shadow-[var(--shadow-hard-sm)]"
          >
            Get Started →
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="safe-container py-8 sm:py-10 max-w-6xl mx-auto space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-accent">
            {activeOrg.name} · {activeRole}
          </p>
          <h1
            className="text-3xl sm:text-4xl font-normal text-text leading-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Invoices
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/invoices/trash"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface px-3 py-2 text-xs font-semibold text-text-2 hover:border-border"
          >
            <Trash2 size={14} /> Trash
          </Link>
          <Link
            href="/org/members"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface px-3 py-2 text-xs font-semibold text-text-2 hover:border-border"
          >
            <Users size={14} /> Team
          </Link>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface px-3 py-2 text-xs font-semibold text-text-2 hover:border-border"
          >
            <FileSpreadsheet size={14} /> Export CSV
          </button>
          {canEditDrafts && (
            <button
              type="button"
              onClick={() => setShowNewInvoice(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent text-accent-text-on px-4 py-2 text-xs font-semibold border border-border shadow-[var(--shadow-hard-sm)]"
            >
              <Plus size={14} /> New Invoice
            </button>
          )}
        </div>
      </div>

      {/* Pinned & Shared Saved Views Strip */}
      <div className="flex flex-wrap items-center gap-2">
        {views.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => applySavedView(v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-border-soft bg-surface hover:border-border px-3 py-1 text-xs font-medium text-text"
          >
            <Bookmark size={11} className="text-accent" />
            {v.name}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setShowSaveView((v) => !v)}
          className="inline-flex items-center gap-1 rounded-full border border-dashed border-border-soft px-3 py-1 text-xs text-text-3 hover:text-text"
        >
          <Plus size={11} /> Save view
        </button>
      </div>

      {showSaveView && (
        <form onSubmit={handleSaveView} className="rounded-xl border border-border bg-surface p-4 flex flex-wrap items-center gap-3">
          <input
            type="text"
            required
            placeholder="View name (e.g. FY26 Unpaid)"
            value={viewName}
            onChange={(e) => setViewName(e.target.value)}
            className="rounded-lg border border-border-soft bg-input px-3 py-1.5 text-xs text-text"
          />
          <label className="inline-flex items-center gap-1.5 text-xs text-text-2">
            <input type="checkbox" checked={viewShared} onChange={(e) => setViewShared(e.target.checked)} />
            Share with org
          </label>
          <label className="inline-flex items-center gap-1.5 text-xs text-text-2">
            <input type="checkbox" checked={viewPinned} onChange={(e) => setViewPinned(e.target.checked)} />
            Pin
          </label>
          <button type="submit" className="rounded-lg bg-accent text-accent-text-on px-3 py-1.5 text-xs font-semibold border border-border">
            Save
          </button>
        </form>
      )}

      {/* Search + Sort + Filter Bar */}
      <div className="rounded-2xl border-2 border-border bg-surface p-4 shadow-[var(--shadow-hard-card)] space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-3" />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Search by client, invoice number, item, or amount..."
              aria-label="Search invoices"
              className="w-full rounded-xl border border-border-soft bg-input pl-9 pr-20 py-2 text-sm text-text"
            />
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("toolout-open-palette"))}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-mono px-1.5 py-0.5 rounded bg-surface-2 border border-border-soft text-text-3"
            >
              Ctrl+K
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={sortField}
              onChange={(e) => setSortField(e.target.value)}
              aria-label="Sort invoices by"
              className="rounded-xl border border-border-soft bg-input px-3 py-2 text-xs font-medium text-text"
            >
              <option value="issue_date">Issue Date</option>
              <option value="due_date">Due Date</option>
              <option value="total">Amount</option>
              <option value="client_name">Client Name</option>
              <option value="invoice_number">Invoice #</option>
              <option value="updated_at">Last Updated</option>
              {debouncedQuery.trim() && <option value="relevance">Relevance</option>}
            </select>
            <button
              type="button"
              onClick={() => setSortDir((d) => (d === "desc" ? "asc" : "desc"))}
              className="rounded-xl border border-border-soft bg-input px-3 py-2 text-xs font-semibold text-text"
            >
              {sortDir.toUpperCase()}
            </button>
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
                showFilters ? "border-accent bg-accent-soft text-accent" : "border-border-soft bg-input text-text"
              }`}
            >
              <Filter size={13} /> Filters
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="pt-3 border-t border-border-soft grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="space-y-1.5">
              <span className="font-semibold text-text-3 uppercase">Status</span>
              <div className="flex flex-wrap gap-1.5">
                {ALL_STATUSES.map((st) => {
                  const active = statuses.includes(st);
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() =>
                        setStatuses((prev) =>
                          active ? prev.filter((s) => s !== st) : [...prev, st]
                        )
                      }
                      className={`px-2 py-0.5 rounded-md border uppercase text-[10px] font-semibold ${
                        active ? "bg-accent text-accent-text-on border-border" : "bg-surface-2 text-text-2 border-border-soft"
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="font-semibold text-text-3 uppercase">Date Preset</span>
              <select
                value={datePreset}
                onChange={(e) => applyPreset(e.target.value as DatePreset)}
                className="w-full rounded-lg border border-border-soft bg-input px-2.5 py-1.5 text-xs text-text"
              >
                <option value="custom">Custom Range</option>
                <option value="today">Today</option>
                <option value="this_week">This Week</option>
                <option value="this_month">This Month</option>
                <option value="last_month">Last Month</option>
                <option value="this_quarter">This Quarter</option>
                <option value="this_fy">This Financial Year</option>
                <option value="last_fy">Last Financial Year</option>
              </select>
              <div className="grid grid-cols-2 gap-1.5">
                <input type="date" value={issueFrom} onChange={(e) => { setDatePreset("custom"); setIssueFrom(e.target.value); }} className="rounded-lg border border-border-soft bg-input px-2 py-1 text-xs" />
                <input type="date" value={issueTo} onChange={(e) => { setDatePreset("custom"); setIssueTo(e.target.value); }} className="rounded-lg border border-border-soft bg-input px-2 py-1 text-xs" />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="font-semibold text-text-3 uppercase">Amount &amp; Tag</span>
              <div className="grid grid-cols-2 gap-1.5">
                <input type="number" placeholder="Min" value={amountMin} onChange={(e) => setAmountMin(e.target.value)} className="rounded-lg border border-border-soft bg-input px-2 py-1 text-xs" />
                <input type="number" placeholder="Max" value={amountMax} onChange={(e) => setAmountMax(e.target.value)} className="rounded-lg border border-border-soft bg-input px-2 py-1 text-xs" />
              </div>
              <select value={tagId} onChange={(e) => setTagId(e.target.value)} className="w-full rounded-lg border border-border-soft bg-input px-2.5 py-1.5 text-xs text-text">
                <option value="">All Tags</option>
                {tags.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <span className="font-semibold text-text-3 uppercase">Payment &amp; Archive</span>
              <select value={paymentState} onChange={(e) => setPaymentState(e.target.value)} className="w-full rounded-lg border border-border-soft bg-input px-2.5 py-1.5 text-xs text-text">
                <option value="">Any payment state</option>
                <option value="unpaid">Unpaid only</option>
                <option value="paid">Paid only</option>
              </select>
              <label className="flex items-center gap-1.5 text-text-2 pt-1">
                <input type="checkbox" checked={overdueOnly} onChange={(e) => setOverdueOnly(e.target.checked)} />
                Overdue only
              </label>
              <label className="flex items-center gap-1.5 text-text-2">
                <input type="checkbox" checked={includeArchived} onChange={(e) => setIncludeArchived(e.target.checked)} />
                Include archived FYs
              </label>
            </div>
          </div>
        )}

        {/* Result Summary Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-text-3">
          <span>
            <strong className="text-text">{totalCount.toLocaleString()}</strong> invoices ·{" "}
            <strong className="text-text">{formatMoney(totalSum, activeOrg.default_currency)}</strong>
          </span>
          {(debouncedQuery || Object.keys(activeFiltersPayload).length > 0) && (
            <button type="button" onClick={clearFilters} className="text-accent font-semibold hover:underline">
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectedIds.size > 0 && (
        <div className="rounded-xl border-2 border-border bg-accent-soft px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-semibold text-text inline-flex items-center gap-1.5">
            <CheckSquare size={14} className="text-accent" />
            {selectedIds.size} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                disabled={bulkBusy}
                onClick={bulkMarkPaid}
                className="rounded-lg bg-success text-white px-3 py-1.5 font-semibold"
              >
                Mark Paid
              </button>
            )}
            {canEditDrafts && tags.length > 0 && (
              <select
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) bulkAddTag(e.target.value);
                  e.target.value = "";
                }}
                className="rounded-lg border border-border-soft bg-surface px-2.5 py-1.5 text-xs text-text"
              >
                <option value="" disabled>+ Add Tag...</option>
                {tags.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            )}
            <button
              type="button"
              disabled={bulkBusy}
              onClick={bulkDownloadZip}
              className="inline-flex items-center gap-1 rounded-lg bg-surface border border-border px-3 py-1.5 font-semibold text-text"
            >
              <Download size={13} /> PDFs ZIP
            </button>
          </div>
        </div>
      )}

      {err && <div className="rounded-xl border border-danger bg-danger-soft px-4 py-3 text-xs text-danger">{err}</div>}

      {/* Table / Empty / Skeleton */}
      <div className="rounded-2xl border-2 border-border bg-surface shadow-[var(--shadow-hard-card)] overflow-x-auto">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-12 rounded-xl bg-surface-2 animate-pulse" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <FolderArchive size={32} className="mx-auto text-text-3" />
            <p className="text-base font-semibold text-text">No invoices match these filters</p>
            <p className="text-xs text-text-3">Try clearing filters or create your first draft invoice.</p>
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl border border-border bg-surface-2 px-4 py-2 text-xs font-semibold text-text"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border-soft bg-surface-2 text-[11px] uppercase tracking-wider text-text-3">
              <tr>
                <th className="p-3 w-8">
                  <input
                    type="checkbox"
                    aria-label="Select all loaded invoices"
                    checked={rows.length > 0 && selectedIds.size === rows.length}
                    onChange={(e) =>
                      setSelectedIds(e.target.checked ? new Set(rows.map((r) => r.id)) : new Set())
                    }
                  />
                </th>
                <th className="p-3">Invoice #</th>
                <th className="p-3">Client</th>
                <th className="p-3">Status</th>
                <th className="p-3">Issue Date</th>
                <th className="p-3">Due Date</th>
                <th className="p-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-soft">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-surface-2/60 transition-colors">
                  <td className="p-3">
                    <input
                      type="checkbox"
                      aria-label={`Select ${row.invoice_number}`}
                      checked={selectedIds.has(row.id)}
                      onChange={(e) => {
                        const next = new Set(selectedIds);
                        if (e.target.checked) next.add(row.id);
                        else next.delete(row.id);
                        setSelectedIds(next);
                      }}
                    />
                  </td>
                  <td className="p-3 font-mono font-semibold text-text">
                    <Link href={`/invoices/${row.id}`} className="hover:text-accent underline underline-offset-4">
                      {row.invoice_number}
                    </Link>
                    {row.is_archived && <Archive size={11} className="inline ml-1.5 text-text-3" />}
                  </td>
                  <td className="p-3 text-text-2">
                    {row.client_id ? (
                      <Link href={`/clients/${row.client_id}`} className="hover:text-text hover:underline">
                        {row.client_name_cache || "Client"}
                      </Link>
                    ) : (
                      <span>{row.client_name_cache || "Unassigned"}</span>
                    )}
                  </td>
                  <td className="p-3"><StatusBadge status={row.status} /></td>
                  <td className="p-3 text-text-2">{row.issue_date}</td>
                  <td className="p-3 text-text-3">{row.due_date || "—"}</td>
                  <td className="p-3 text-right font-semibold text-text">
                    {formatMoney(row.total, row.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {nextCursor && (
        <div className="flex justify-center">
          <button
            type="button"
            disabled={loadingMore}
            onClick={() => fetchPage(nextCursor)}
            className="rounded-xl border-2 border-border bg-surface px-5 py-2.5 text-xs font-semibold text-text shadow-[var(--shadow-hard-sm)]"
          >
            {loadingMore ? "Loading more..." : "Load next 25 invoices"}
          </button>
        </div>
      )}

      {/* New Draft Invoice Modal */}
      {showNewInvoice && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleCreateDraft} className="w-full max-w-md rounded-2xl border-2 border-border bg-surface p-6 shadow-[var(--shadow-hard-lg)] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-normal text-text" style={{ fontFamily: "var(--font-serif)" }}>
                Create Invoice
              </h2>
              <button type="button" onClick={() => setShowNewInvoice(false)} aria-label="Close">
                <X size={16} />
              </button>
            </div>
            <label className="block text-xs text-text-2 space-y-1">
              <span>Who are you billing? (Client Name)</span>
              <input
                type="text"
                required
                list="org-clients-list"
                value={draftClientName}
                onChange={(e) => setDraftClientName(e.target.value)}
                placeholder="e.g. Acme Global Corp"
                className="w-full rounded-xl border border-border-soft bg-input px-3 py-2 text-sm text-text"
              />
              <datalist id="org-clients-list">
                {clients.map((c) => <option key={c.id} value={c.name} />)}
              </datalist>
            </label>
            <label className="block text-xs text-text-2 space-y-1">
              <span>Item / Service Description</span>
              <input
                type="text"
                required
                value={draftItemDesc}
                onChange={(e) => setDraftItemDesc(e.target.value)}
                className="w-full rounded-xl border border-border-soft bg-input px-3 py-2 text-sm text-text"
              />
            </label>
            <div className="grid grid-cols-3 gap-3">
              <label className="text-xs text-text-2 space-y-1">
                <span>Qty</span>
                <input type="number" step="0.01" min="0" required value={draftItemQty} onChange={(e) => setDraftItemQty(e.target.value)} className="w-full rounded-xl border border-border-soft bg-input px-3 py-2 text-sm text-text" />
              </label>
              <label className="text-xs text-text-2 space-y-1">
                <span>Rate ({activeOrg.default_currency})</span>
                <input type="number" step="0.01" min="0" required value={draftItemRate} onChange={(e) => setDraftItemRate(e.target.value)} className="w-full rounded-xl border border-border-soft bg-input px-3 py-2 text-sm text-text" />
              </label>
              <label className="text-xs text-text-2 space-y-1">
                <span>Tax %</span>
                <input type="number" step="0.01" min="0" value={draftItemTax} onChange={(e) => setDraftItemTax(e.target.value)} className="w-full rounded-xl border border-border-soft bg-input px-3 py-2 text-sm text-text" />
              </label>
            </div>
            <button type="submit" className="w-full rounded-xl bg-accent text-accent-text-on py-2.5 text-sm font-semibold border border-border shadow-[var(--shadow-hard-sm)]">
              Create &amp; Edit Invoice →
            </button>
          </form>
        </div>
      )}
    </section>
  );
}

export default function InvoicesPage() {
  return (
    <Suspense fallback={<div className="safe-container py-12 text-sm text-text-3">Loading invoices...</div>}>
      <InvoicesWorkspaceInner />
    </Suspense>
  );
}
