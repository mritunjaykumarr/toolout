"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Archive,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  Lock,
  Paperclip,
  Plus,
  Send,
  Trash2,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useOrg } from "@/components/OrgProvider";
import { formatMoney } from "@/lib/invoices/totals";
import { generateInvoicePdfBytes, triggerPdfDownload } from "@/lib/invoices/pdf";

interface InvoiceDetailRow {
  id: string;
  org_id: string;
  client_id: string | null;
  invoice_number: string;
  status: string;
  issue_date: string;
  due_date: string | null;
  paid_at: string | null;
  currency: string;
  place_of_supply: string;
  gstin_snapshot: any;
  subtotal: number;
  tax_amount: number;
  tax_breakdown: any[];
  discount: number;
  total: number;
  notes: string;
  payment_reference: string;
  client_name_cache: string;
  sent_snapshot: any;
  pdf_storage_path: string | null;
  pdf_version: number;
  is_archived: boolean;
  deleted_at: string | null;
  created_by: string;
}

interface LineItemRow {
  id: string;
  description: string;
  hsn_sac: string;
  quantity: number;
  rate: number;
  tax_rate: number;
  line_total: number;
  line_tax: number;
}

interface ActivityRow {
  id: string;
  action: string;
  actor_id: string | null;
  metadata: any;
  created_at: string;
}

interface AttachmentRow {
  id: string;
  file_name: string;
  size_bytes: number;
  storage_path: string;
  created_at: string;
}

export default function InvoiceDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { activeOrg, canEditDrafts, isAdmin } = useOrg();

  const [invoice, setInvoice] = useState<InvoiceDetailRow | null>(null);
  const [items, setItems] = useState<LineItemRow[]>([]);
  const [logs, setLogs] = useState<ActivityRow[]>([]);
  const [attachments, setAttachments] = useState<AttachmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [newDesc, setNewDesc] = useState("");
  const [newHsn, setNewHsn] = useState("");
  const [newQty, setNewQty] = useState("1");
  const [newRate, setNewRate] = useState("1000");
  const [newTax, setNewTax] = useState("18");
  const [editIssueDate, setEditIssueDate] = useState("");
  const [editDueDate, setEditDueDate] = useState("");
  const [editPlaceOfSupply, setEditPlaceOfSupply] = useState("");
  const [editDiscount, setEditDiscount] = useState("0");
  const [editNotes, setEditNotes] = useState("");
  const [savedNote, setSavedNote] = useState<string | null>(null);

  const invoiceId = params?.id || "";

  const load = useCallback(async () => {
    if (!activeOrg || !invoiceId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = getSupabaseBrowserClient();
      const [invRes, itRes, logRes, attRes] = await Promise.all([
        supabase.from("invoices").select("*").eq("id", invoiceId).eq("org_id", activeOrg.id).single(),
        supabase.from("invoice_items").select("*").eq("invoice_id", invoiceId).order("position").order("created_at"),
        supabase.from("activity_log").select("*").eq("invoice_id", invoiceId).order("created_at", { ascending: false }),
        supabase.from("invoice_attachments").select("*").eq("invoice_id", invoiceId).order("created_at", { ascending: false }),
      ]);
      const inv = (invRes.data as InvoiceDetailRow) || null;
      setInvoice(inv);
      if (inv) {
        setEditIssueDate(inv.issue_date || "");
        setEditDueDate(inv.due_date || "");
        setEditPlaceOfSupply(inv.place_of_supply || "");
        setEditDiscount(String(inv.discount ?? 0));
        setEditNotes(inv.notes || "");
      }
      setItems((itRes.data as LineItemRow[]) || []);
      setLogs((logRes.data as ActivityRow[]) || []);
      setAttachments((attRes.data as AttachmentRow[]) || []);
    } finally {
      setLoading(false);
    }
  }, [activeOrg, invoiceId]);

  useEffect(() => {
    load();
  }, [load]);

  const isDraft = invoice?.status === "draft" && !invoice?.deleted_at;
  const canMutateDraft = Boolean(
    isDraft && (isAdmin || (canEditDrafts && invoice?.created_by === user?.id))
  );

  const handleAddLineItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrg || !invoice || !canMutateDraft || !newDesc.trim()) return;
    setBusy(true);
    setErr(null);
    try {
      const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.from("invoice_items").insert({
        org_id: activeOrg.id,
        invoice_id: invoice.id,
        position: items.length,
        description: newDesc.trim(),
        hsn_sac: newHsn.trim(),
        quantity: Number(newQty || 1),
        rate: Number(newRate || 0),
        tax_rate: Number(newTax || 0),
        created_by: user?.id,
        updated_by: user?.id,
      });
      if (error) setErr(error.message);
      else {
        setNewDesc("");
        setNewHsn("");
        await load();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateLineItem = async (
    itemId: string,
    patch: Partial<Pick<LineItemRow, "description" | "hsn_sac" | "quantity" | "rate" | "tax_rate">>
  ) => {
    if (!canMutateDraft) return;
    setErr(null);
    const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase
      .from("invoice_items")
      .update({ ...patch, updated_by: user?.id })
      .eq("id", itemId);
    if (error) setErr(error.message);
    else await load();
  };

  const handleSaveDraftDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoice || !canMutateDraft) return;
    setBusy(true);
    setErr(null);
    setSavedNote(null);
    try {
      const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase
        .from("invoices")
        .update({
          issue_date: editIssueDate,
          due_date: editDueDate || null,
          place_of_supply: editPlaceOfSupply.trim(),
          discount: Number(editDiscount || 0),
          notes: editNotes,
          updated_by: user?.id,
        })
        .eq("id", invoice.id);
      if (error) setErr(error.message);
      else {
        setSavedNote("Draft details saved.");
        await load();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteLineItem = async (itemId: string) => {
    if (!canMutateDraft) return;
    const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.from("invoice_items").delete().eq("id", itemId);
    if (error) setErr(error.message);
    else await load();
  };

  const handleFinalizeAndStorePdf = async () => {
    if (!activeOrg || !invoice || !canMutateDraft) return;
    setBusy(true);
    setErr(null);
    try {
      const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = getSupabaseBrowserClient();
      const { data: finalized, error: finErr } = await supabase.rpc("finalize_invoice", {
        p_invoice_id: invoice.id,
      });
      if (finErr) throw finErr;
      const fin = finalized as InvoiceDetailRow;
      const snap = fin.sent_snapshot || {};

      // Generate immutable PDF from sent_snapshot & upload to private Storage
      const pdfBytes = await generateInvoicePdfBytes({
        invoiceNumber: fin.invoice_number,
        issueDate: fin.issue_date,
        dueDate: fin.due_date,
        currency: fin.currency,
        fromName: snap.business?.name || activeOrg.name,
        fromEmail: snap.business?.email,
        fromAddress: snap.business?.address,
        fromGstin: fin.gstin_snapshot?.business_gstin,
        clientName: snap.client?.name || fin.client_name_cache || "Client",
        clientEmail: snap.client?.email,
        clientAddress: snap.client?.address,
        clientGstin: fin.gstin_snapshot?.client_gstin,
        placeOfSupply: fin.place_of_supply,
        items: snap.items || items,
        discount: Number(fin.discount || 0),
        subtotal: Number(fin.subtotal || 0),
        taxAmount: Number(fin.tax_amount || 0),
        total: Number(fin.total || 0),
        notes: fin.notes,
        status: fin.status,
      });

      const nextVer = (fin.pdf_version || 0) + 1;
      const storagePath = `${activeOrg.id}/${fin.id}/v${nextVer}.pdf`;
      const up = await supabase.storage
        .from("invoice-pdfs")
        .upload(storagePath, new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" }), {
          upsert: true,
        });

      if (!up.error) {
        await supabase.from("invoice_pdf_versions").insert({
          org_id: activeOrg.id,
          invoice_id: fin.id,
          version: nextVer,
          storage_path: storagePath,
          snapshot: snap,
          created_by: user?.id,
        });
        await supabase
          .from("invoices")
          .update({ pdf_storage_path: storagePath, pdf_version: nextVer })
          .eq("id", fin.id);
      }

      await load();
    } catch (e: any) {
      setErr(e?.message || "Failed to finalize invoice");
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadOriginalPdf = async () => {
    if (!activeOrg || !invoice) return;
    setBusy(true);
    try {
      const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = getSupabaseBrowserClient();
      if (invoice.pdf_storage_path) {
        const { data } = await supabase.storage
          .from("invoice-pdfs")
          .createSignedUrl(invoice.pdf_storage_path, 60);
        if (data?.signedUrl) {
          window.open(data.signedUrl, "_blank", "noopener,noreferrer");
          return;
        }
      }

      const snap = invoice.sent_snapshot;
      const bytes = await generateInvoicePdfBytes({
        invoiceNumber: invoice.invoice_number,
        issueDate: invoice.issue_date,
        dueDate: invoice.due_date,
        currency: invoice.currency,
        fromName: snap?.business?.name || activeOrg.name,
        clientName: snap?.client?.name || invoice.client_name_cache || "Client",
        fromGstin: invoice.gstin_snapshot?.business_gstin,
        clientGstin: invoice.gstin_snapshot?.client_gstin,
        placeOfSupply: invoice.place_of_supply,
        items: snap?.items || items,
        discount: Number(invoice.discount || 0),
        subtotal: Number(invoice.subtotal || 0),
        taxAmount: Number(invoice.tax_amount || 0),
        total: Number(invoice.total || 0),
        notes: invoice.notes,
        status: invoice.status,
      });
      triggerPdfDownload(bytes, `${invoice.invoice_number.replace(/[^a-zA-Z0-9._-]/g, "_")}.pdf`);
    } finally {
      setBusy(false);
    }
  };

  const updateLifecycle = async (patch: Record<string, any>) => {
    if (!invoice || !isAdmin) return;
    setBusy(true);
    setErr(null);
    try {
      const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.from("invoices").update(patch).eq("id", invoice.id);
      if (error) setErr(error.message);
      else await load();
    } finally {
      setBusy(false);
    }
  };

  const handleUploadAttachment = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeOrg || !invoice || !canEditDrafts) return;
    setBusy(true);
    setErr(null);
    try {
      const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = getSupabaseBrowserClient();
      const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const path = `${activeOrg.id}/${invoice.id}/${safeName}`;
      const up = await supabase.storage.from("invoice-attachments").upload(path, file);
      if (up.error) throw up.error;
      const { error: dbErr } = await supabase.from("invoice_attachments").insert({
        org_id: activeOrg.id,
        invoice_id: invoice.id,
        file_name: file.name,
        mime_type: file.type || "application/octet-stream",
        size_bytes: file.size,
        storage_path: path,
        created_by: user?.id,
      });
      if (dbErr) throw dbErr;
      await load();
    } catch (ex: any) {
      setErr(ex?.message || "Attachment upload failed");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <div className="safe-container py-12 max-w-5xl mx-auto text-sm text-text-3">Loading invoice...</div>;
  }

  if (!invoice || !activeOrg) {
    return (
      <section className="safe-container py-12 max-w-3xl mx-auto space-y-3">
        <Link href="/invoices" className="text-xs text-text-3 hover:text-text inline-flex items-center gap-1">
          <ArrowLeft size={13} /> Back to Invoices
        </Link>
        <p className="text-sm text-text-2">Invoice not found in this organization.</p>
      </section>
    );
  }

  const displayItems: LineItemRow[] =
    invoice.sent_snapshot?.items && !isDraft ? invoice.sent_snapshot.items : items;

  return (
    <section className="safe-container py-8 sm:py-10 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <Link href="/invoices" className="inline-flex items-center gap-1 text-xs text-text-3 hover:text-text">
            <ArrowLeft size={13} /> Back to Invoices
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl sm:text-4xl font-normal text-text font-mono" style={{ fontFamily: "var(--font-serif)" }}>
              {invoice.invoice_number}
            </h1>
            <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold uppercase bg-accent-soft text-accent border border-border-soft">
              {invoice.status}
            </span>
            {!isDraft && (
              <span className="inline-flex items-center gap-1 text-xs text-text-3">
                <Lock size={12} /> Sent &amp; Locked
              </span>
            )}
          </div>
          <p className="text-xs text-text-3">
            Client:{" "}
            {invoice.client_id ? (
              <Link href={`/clients/${invoice.client_id}`} className="underline text-text">
                {invoice.sent_snapshot?.client?.name || invoice.client_name_cache || "Client"}
              </Link>
            ) : (
              invoice.client_name_cache || "Unassigned"
            )}{" "}
            · Issue: {invoice.issue_date} {invoice.due_date ? `· Due: ${invoice.due_date}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={handleDownloadOriginalPdf}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-text shadow-[var(--shadow-hard-sm)]"
          >
            <Download size={14} /> {invoice.pdf_storage_path ? "Download Original PDF" : "Download PDF"}
          </button>

          {canMutateDraft && (
            <button
              type="button"
              disabled={busy}
              onClick={handleFinalizeAndStorePdf}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent text-accent-text-on px-4 py-2 text-xs font-semibold border border-border shadow-[var(--shadow-hard-sm)]"
            >
              <Send size={14} /> Send &amp; Lock Invoice
            </button>
          )}

          {isAdmin && invoice.status === "sent" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => updateLifecycle({ status: "paid", paid_at: new Date().toISOString() })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-success text-white px-3.5 py-2 text-xs font-semibold"
            >
              <CheckCircle2 size={14} /> Mark Paid
            </button>
          )}

          {isAdmin && !isDraft && invoice.status !== "void" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => updateLifecycle({ status: "void" })}
              className="inline-flex items-center gap-1.5 rounded-xl border border-danger text-danger px-3 py-2 text-xs font-semibold"
            >
              <XCircle size={14} /> Cancel (Void)
            </button>
          )}

          {isAdmin && !invoice.is_archived && !isDraft && (
            <button
              type="button"
              disabled={busy}
              onClick={() => updateLifecycle({ is_archived: true })}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface px-3 py-2 text-xs font-semibold text-text-2"
            >
              <Archive size={14} /> Archive
            </button>
          )}

          {isAdmin && !invoice.deleted_at && (
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                await updateLifecycle({ deleted_at: new Date().toISOString() });
                router.push("/invoices/trash");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface px-3 py-2 text-xs font-semibold text-danger"
            >
              <Trash2 size={14} /> Move to Trash
            </button>
          )}
        </div>
      </div>

      {err && <div className="rounded-xl border border-danger bg-danger-soft px-4 py-3 text-xs text-danger">{err}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Line Items & Totals */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl border-2 border-border bg-surface p-5 shadow-[var(--shadow-hard-card)] space-y-4">
            <h2 className="text-base font-bold text-text">Invoice Items</h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border-soft text-[11px] uppercase text-text-3">
                  <tr>
                    <th className="py-2 pr-2">Description</th>
                    <th className="py-2 px-2">HSN/SAC</th>
                    <th className="py-2 px-2 text-right">Qty</th>
                    <th className="py-2 px-2 text-right">Rate</th>
                    <th className="py-2 px-2 text-right">Tax %</th>
                    <th className="py-2 pl-2 text-right">Total</th>
                    {canMutateDraft && <th className="py-2 w-8" />}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-soft">
                  {displayItems.map((it) => (
                    <tr key={it.id}>
                      <td className="py-2 pr-2 font-medium text-text">
                        {canMutateDraft ? (
                          <input
                            type="text"
                            defaultValue={it.description}
                            aria-label="Edit item description"
                            onBlur={(e) => {
                              const val = e.target.value.trim();
                              if (val && val !== it.description) handleUpdateLineItem(it.id, { description: val });
                            }}
                            className="w-full rounded-lg border border-transparent hover:border-border-soft focus:border-border bg-transparent px-1.5 py-1 text-text"
                          />
                        ) : (
                          it.description
                        )}
                      </td>
                      <td className="py-2 px-1 text-text-3">
                        {canMutateDraft ? (
                          <input
                            type="text"
                            defaultValue={it.hsn_sac || ""}
                            placeholder="—"
                            aria-label="Edit HSN/SAC"
                            onBlur={(e) => {
                              const val = e.target.value.trim();
                              if (val !== (it.hsn_sac || "")) handleUpdateLineItem(it.id, { hsn_sac: val });
                            }}
                            className="w-20 rounded-lg border border-transparent hover:border-border-soft focus:border-border bg-transparent px-1.5 py-1 text-text-2"
                          />
                        ) : (
                          it.hsn_sac || "—"
                        )}
                      </td>
                      <td className="py-2 px-1 text-right text-text-2">
                        {canMutateDraft ? (
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            defaultValue={it.quantity}
                            aria-label="Edit quantity"
                            onBlur={(e) => {
                              const val = Number(e.target.value);
                              if (!Number.isNaN(val) && val !== it.quantity) handleUpdateLineItem(it.id, { quantity: val });
                            }}
                            className="w-16 text-right rounded-lg border border-transparent hover:border-border-soft focus:border-border bg-transparent px-1.5 py-1 text-text"
                          />
                        ) : (
                          it.quantity
                        )}
                      </td>
                      <td className="py-2 px-1 text-right text-text-2">
                        {canMutateDraft ? (
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            defaultValue={it.rate}
                            aria-label="Edit rate"
                            onBlur={(e) => {
                              const val = Number(e.target.value);
                              if (!Number.isNaN(val) && val !== it.rate) handleUpdateLineItem(it.id, { rate: val });
                            }}
                            className="w-24 text-right rounded-lg border border-transparent hover:border-border-soft focus:border-border bg-transparent px-1.5 py-1 text-text"
                          />
                        ) : (
                          formatMoney(it.rate, invoice.currency)
                        )}
                      </td>
                      <td className="py-2 px-1 text-right text-text-3">
                        {canMutateDraft ? (
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            max="100"
                            defaultValue={it.tax_rate}
                            aria-label="Edit tax rate"
                            onBlur={(e) => {
                              const val = Number(e.target.value);
                              if (!Number.isNaN(val) && val !== it.tax_rate) handleUpdateLineItem(it.id, { tax_rate: val });
                            }}
                            className="w-16 text-right rounded-lg border border-transparent hover:border-border-soft focus:border-border bg-transparent px-1.5 py-1 text-text"
                          />
                        ) : (
                          `${it.tax_rate}%`
                        )}
                      </td>
                      <td className="py-2 pl-2 text-right font-semibold text-text">
                        {formatMoney(Number(it.line_total || 0) + Number(it.line_tax || 0), invoice.currency)}
                      </td>
                      {canMutateDraft && (
                        <td className="py-2 text-right">
                          <button type="button" onClick={() => handleDeleteLineItem(it.id)} aria-label="Delete item" className="text-text-3 hover:text-danger">
                            <Trash2 size={13} />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {canMutateDraft && (
              <form onSubmit={handleAddLineItem} className="pt-3 border-t border-border-soft grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs">
                <input required placeholder="Item description" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} className="col-span-2 rounded-lg border border-border-soft bg-input px-2.5 py-1.5 text-text" />
                <input placeholder="HSN/SAC" value={newHsn} onChange={(e) => setNewHsn(e.target.value)} className="rounded-lg border border-border-soft bg-input px-2.5 py-1.5 text-text" />
                <input type="number" step="0.01" placeholder="Qty" value={newQty} onChange={(e) => setNewQty(e.target.value)} className="rounded-lg border border-border-soft bg-input px-2.5 py-1.5 text-text" />
                <input type="number" step="0.01" placeholder="Rate" value={newRate} onChange={(e) => setNewRate(e.target.value)} className="rounded-lg border border-border-soft bg-input px-2.5 py-1.5 text-text" />
                <div className="flex gap-1">
                  <input type="number" step="0.01" placeholder="Tax%" value={newTax} onChange={(e) => setNewTax(e.target.value)} className="w-14 rounded-lg border border-border-soft bg-input px-2 py-1.5 text-text" />
                  <button type="submit" disabled={busy} className="flex-1 rounded-lg bg-accent text-accent-text-on px-2.5 py-1.5 font-semibold border border-border inline-flex items-center justify-center">
                    <Plus size={14} />
                  </button>
                </div>
              </form>
            )}

            <div className="pt-3 border-t border-border-soft flex flex-col items-end gap-1 text-xs">
              <div className="flex justify-between w-56 text-text-2">
                <span>Subtotal</span>
                <span>{formatMoney(invoice.subtotal, invoice.currency)}</span>
              </div>
              <div className="flex justify-between w-56 text-text-2">
                <span>Tax</span>
                <span>{formatMoney(invoice.tax_amount, invoice.currency)}</span>
              </div>
              {Number(invoice.discount || 0) > 0 && (
                <div className="flex justify-between w-56 text-danger">
                  <span>Discount</span>
                  <span>-{formatMoney(invoice.discount, invoice.currency)}</span>
                </div>
              )}
              <div className="flex justify-between w-56 text-base font-bold text-text pt-1 border-t border-border-soft">
                <span>Total</span>
                <span className="text-accent">{formatMoney(invoice.total, invoice.currency)}</span>
              </div>
            </div>
          </div>

          {canMutateDraft && (
            <form onSubmit={handleSaveDraftDetails} className="rounded-2xl border-2 border-border bg-surface p-5 shadow-[var(--shadow-hard-card)] space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-text">Dates, Discount &amp; Notes</h2>
                {savedNote && <span className="text-success font-semibold">{savedNote}</span>}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <label className="space-y-1 text-text-2">
                  <span>Issue Date</span>
                  <input type="date" value={editIssueDate} onChange={(e) => setEditIssueDate(e.target.value)} className="w-full rounded-lg border border-border-soft bg-input px-2.5 py-1.5 text-text" />
                </label>
                <label className="space-y-1 text-text-2">
                  <span>Due Date</span>
                  <input type="date" value={editDueDate} onChange={(e) => setEditDueDate(e.target.value)} className="w-full rounded-lg border border-border-soft bg-input px-2.5 py-1.5 text-text" />
                </label>
                <label className="space-y-1 text-text-2">
                  <span>Place of Supply</span>
                  <input type="text" placeholder="e.g. KA" value={editPlaceOfSupply} onChange={(e) => setEditPlaceOfSupply(e.target.value)} className="w-full rounded-lg border border-border-soft bg-input px-2.5 py-1.5 text-text" />
                </label>
                <label className="space-y-1 text-text-2">
                  <span>Discount ({invoice.currency})</span>
                  <input type="number" step="0.01" min="0" value={editDiscount} onChange={(e) => setEditDiscount(e.target.value)} className="w-full rounded-lg border border-border-soft bg-input px-2.5 py-1.5 text-text" />
                </label>
              </div>
              <label className="block space-y-1 text-text-2">
                <span>Payment Instructions / Notes</span>
                <textarea rows={2} value={editNotes} onChange={(e) => setEditNotes(e.target.value)} placeholder="Bank details, UPI ID, or payment terms..." className="w-full rounded-lg border border-border-soft bg-input px-3 py-2 text-text" />
              </label>
              <div className="flex justify-end">
                <button type="submit" disabled={busy} className="rounded-xl bg-surface-2 border border-border px-4 py-2 font-semibold text-text hover:border-accent">
                  Save Details
                </button>
              </div>
            </form>
          )}

          {/* Attachments */}
          <div className="rounded-2xl border-2 border-border bg-surface p-5 shadow-[var(--shadow-hard-card)] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-text inline-flex items-center gap-1.5">
                <Paperclip size={14} className="text-accent" /> Receipts &amp; Files
              </h2>
              {canEditDrafts && (
                <label className="cursor-pointer rounded-lg border border-border-soft bg-surface-2 px-3 py-1.5 text-xs font-semibold text-text hover:border-border">
                  + Upload file
                  <input type="file" className="hidden" onChange={handleUploadAttachment} />
                </label>
              )}
            </div>
            {attachments.length === 0 ? (
              <p className="text-xs text-text-3">No attachments uploaded yet.</p>
            ) : (
              <div className="space-y-2">
                {attachments.map((att) => (
                  <div key={att.id} className="flex items-center justify-between rounded-xl bg-surface-2 px-3 py-2 text-xs">
                    <span className="font-medium text-text truncate">{att.file_name}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
                        const supabase = getSupabaseBrowserClient();
                        const { data } = await supabase.storage
                          .from("invoice-attachments")
                          .createSignedUrl(att.storage_path, 60);
                        if (data?.signedUrl) window.open(data.signedUrl, "_blank", "noopener,noreferrer");
                      }}
                      className="text-accent font-semibold hover:underline shrink-0"
                    >
                      Download
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Activity Timeline */}
        <div className="rounded-2xl border-2 border-border bg-surface p-5 shadow-[var(--shadow-hard-card)] space-y-4 h-fit">
          <h2 className="text-sm font-bold text-text inline-flex items-center gap-1.5">
            <Clock size={14} className="text-accent" /> History
          </h2>
          <div className="space-y-3">
            {logs.length === 0 ? (
              <p className="text-xs text-text-3">No activity events logged yet.</p>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="border-l-2 border-accent pl-3 py-0.5 space-y-0.5 text-xs">
                  <p className="font-semibold uppercase text-text">{log.action}</p>
                  <p className="text-[11px] text-text-3">
                    {new Date(log.created_at).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
