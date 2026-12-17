'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Download,
  Plus,
  Trash2,
  ShieldCheck,
  ArrowUpRight,
  Building2,
} from 'lucide-react';
import { ToolShell, FieldGroup, Input, Select } from '@/components/tool-shell';
import { useAuth } from '@/components/AuthProvider';
import { useOrg } from '@/components/OrgProvider';
import { computeInvoiceTotals, makeDraftInvoiceNumber } from '@/lib/invoices/totals';
import { generateInvoicePdfBytes, triggerPdfDownload } from '@/lib/invoices/pdf';

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export default function InvoiceGeneratorPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { activeOrg, canEditDrafts, createOrganization } = useOrg();

  // Invoice Meta
  const [invoiceNumber, setInvoiceNumber] = useState('INV-2026-001');
  const [issueDate, setIssueDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [currency, setCurrency] = useState('$');

  // Sender / From Details
  const [fromName, setFromName] = useState('Apex Digital Studio');
  const [fromEmail, setFromEmail] = useState('billing@apexdigital.com');
  const [fromAddress, setFromAddress] = useState(
    '100 Innovation Parkway, Suite 400\nSan Francisco, CA 94105'
  );

  // Client / Bill To Details
  const [clientName, setClientName] = useState('Acme Global Corp');
  const [clientEmail, setClientEmail] = useState('accounts@acmeglobal.com');
  const [clientAddress, setClientAddress] = useState(
    '742 Evergreen Terrace\nAustin, TX 78701'
  );

  // Items
  const [items, setItems] = useState<InvoiceItem[]>([
    {
      id: '1',
      description: 'Full-Stack Web Application Architecture & Design',
      quantity: 1,
      rate: 2500,
    },
    {
      id: '2',
      description: 'API Integration & Next.js Performance Optimization',
      quantity: 24,
      rate: 85,
    },
    {
      id: '3',
      description: 'Client-side PDF & Media Processing Pipeline',
      quantity: 1,
      rate: 1200,
    },
  ]);

  // Financial calculations
  const [taxRate, setTaxRate] = useState(8);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState(
    'Payment due within 14 days of issue date. Bank wire details: Routing #021000021, Account #894572810.'
  );

  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isSavingToOrg, setIsSavingToOrg] = useState(false);
  const [saveErr, setSaveErr] = useState<string | null>(null);

  // Computed Totals (shared module)
  const { subtotal, taxAmount, total } = useMemo(() => {
    return computeInvoiceTotals(items, {
      discount,
      fallbackTaxRate: taxRate,
    });
  }, [items, taxRate, discount]);

  // Line Item actions
  const addItem = () => {
    setItems([
      ...items,
      {
        id: String(Date.now()),
        description: 'New Consulting Service',
        quantity: 1,
        rate: 100,
      },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    setItems(items.filter((item) => item.id !== id));
  };

  const updateItem = (
    id: string,
    field: keyof InvoiceItem,
    value: string | number
  ) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          return { ...item, [field]: value };
        }
        return item;
      })
    );
  };

  // Generate Vector PDF via shared pdf-lib module
  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      const pdfBytes = await generateInvoicePdfBytes({
        invoiceNumber,
        issueDate,
        dueDate,
        currency,
        fromName,
        fromEmail,
        fromAddress,
        clientName,
        clientEmail,
        clientAddress,
        items,
        discount,
        fallbackTaxRate: taxRate,
        notes,
        subtotal,
        taxAmount,
        total,
      });
      triggerPdfDownload(pdfBytes, `Invoice-${invoiceNumber}.pdf`);
    } catch (err) {
      console.error('PDF generation failed:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleSaveToOrg = async () => {
    if (!user || isSavingToOrg) return;
    setIsSavingToOrg(true);
    setSaveErr(null);
    try {
      let targetOrg = activeOrg;
      if (!targetOrg) {
        targetOrg = await createOrganization({
          name: fromName.trim() || 'My Organization',
        });
      } else if (!canEditDrafts) {
        setSaveErr('Your current role in this organization is read-only (viewer).');
        return;
      }

      const { getSupabaseBrowserClient } = await import('@/lib/supabase/client');
      const supabase = getSupabaseBrowserClient();

      // Upsert or match client by name inside active org
      let clientId: string | null = null;
      if (clientName.trim()) {
        const { data: foundClient } = await supabase
          .from('clients')
          .select('id')
          .eq('org_id', targetOrg.id)
          .ilike('name', clientName.trim())
          .limit(1)
          .maybeSingle();
        if (foundClient?.id) {
          clientId = foundClient.id;
        } else {
          const { data: createdClient, error: clErr } = await supabase
            .from('clients')
            .insert({
              org_id: targetOrg.id,
              name: clientName.trim(),
              email: clientEmail.trim() || null,
              address: clientAddress.trim() || null,
              created_by: user.id,
              updated_by: user.id,
            })
            .select('id')
            .single();
          if (clErr) throw clErr;
          clientId = createdClient.id;
        }
      }

      const currencyCode =
        currency === '₹' ? 'INR' : currency === '$' ? 'USD' : currency === '€' ? 'EUR' : currency === '£' ? 'GBP' : targetOrg.default_currency;

      const { data: inv, error: invErr } = await supabase
        .from('invoices')
        .insert({
          org_id: targetOrg.id,
          client_id: clientId,
          invoice_number: makeDraftInvoiceNumber(),
          issue_date: issueDate,
          due_date: dueDate || null,
          currency: currencyCode,
          discount: Number(discount || 0),
          notes,
          created_by: user.id,
          updated_by: user.id,
        })
        .select('id')
        .single();
      if (invErr || !inv) throw invErr || new Error('Failed to create draft invoice');

      const itemsPayload = items.map((it, idx) => ({
        org_id: targetOrg.id,
        invoice_id: inv.id,
        position: idx,
        description: it.description,
        quantity: Number(it.quantity || 1),
        rate: Number(it.rate || 0),
        tax_rate: Number(taxRate || 0),
        created_by: user.id,
        updated_by: user.id,
      }));
      const { error: itemsErr } = await supabase.from('invoice_items').insert(itemsPayload);
      if (itemsErr) throw itemsErr;

      router.push(`/invoices/${inv.id}`);
    } catch (e: any) {
      setSaveErr(e?.message || 'Could not save draft to organization');
    } finally {
      setIsSavingToOrg(false);
    }
  };

  return (
    <ToolShell
      breadcrumbs={[
        { label: 'Business', href: '/tools' },
        { label: 'Invoice Generator' },
      ]}
      eyebrow="BUSINESS TOOL · VECTOR PDF BILLING"
      title="Invoice & Receipt Generator."
      italicTitleWord="Generator."
      description="Create itemized client invoices, calculate taxes and discounts, and export crisp print-ready A4 vector PDFs directly in your browser."
      processingMode="client"
      inputsArea={
        <div className="space-y-6 w-full min-w-0">
          {/* Metadata Row */}
          <div
            className="p-5 sm:p-6 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)]"
            style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <FieldGroup label="Invoice Number" htmlFor="inv-num">
                <Input
                  id="inv-num"
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="font-mono h-10 text-xs"
                />
              </FieldGroup>

              <FieldGroup label="Currency" htmlFor="inv-currency">
                <Select
                  id="inv-currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="h-10 text-xs"
                >
                  <option value="$">USD ($)</option>
                  <option value="EUR ">EUR (€)</option>
                  <option value="GBP ">GBP (£)</option>
                  <option value="INR ">INR (₹)</option>
                  <option value="CAD ">CAD ($)</option>
                  <option value="AUD ">AUD ($)</option>
                </Select>
              </FieldGroup>

              <FieldGroup label="Issue Date" htmlFor="inv-issue">
                <Input
                  id="inv-issue"
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="h-10 text-xs"
                />
              </FieldGroup>

              <FieldGroup label="Due Date" htmlFor="inv-due">
                <Input
                  id="inv-due"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="h-10 text-xs"
                />
              </FieldGroup>
            </div>
          </div>

          {/* Parties: From & Bill To */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              className="p-5 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-3"
              style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
            >
              <span className="text-xs font-bold text-[var(--accent)] uppercase tracking-wider block">
                Your Company / Sender
              </span>
              <Input
                type="text"
                aria-label="Your Business Name"
                value={fromName}
                onChange={(e) => setFromName(e.target.value)}
                placeholder="Business Name"
                className="h-10 text-xs"
              />
              <Input
                type="email"
                aria-label="Your Business Email"
                value={fromEmail}
                onChange={(e) => setFromEmail(e.target.value)}
                placeholder="Email Address"
                className="h-10 text-xs"
              />
              <textarea
                aria-label="Your Business Address"
                value={fromAddress}
                onChange={(e) => setFromAddress(e.target.value)}
                placeholder="Business Street Address & Country"
                rows={2}
                className="w-full p-3 rounded-xl bg-[var(--input)] border border-[var(--border-soft)] focus:border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-3)] text-xs focus:outline-none"
              />
            </div>

            <div
              className="p-5 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-3"
              style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
            >
              <span className="text-xs font-bold text-[var(--info)] uppercase tracking-wider block">
                Bill To / Client
              </span>
              <Input
                type="text"
                aria-label="Client Name"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Client / Company Name"
                className="h-10 text-xs"
              />
              <Input
                type="email"
                aria-label="Client Email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="Client Contact Email"
                className="h-10 text-xs"
              />
              <textarea
                aria-label="Client Billing Address"
                value={clientAddress}
                onChange={(e) => setClientAddress(e.target.value)}
                placeholder="Client Physical or Billing Address"
                rows={2}
                className="w-full p-3 rounded-xl bg-[var(--input)] border border-[var(--border-soft)] focus:border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-3)] text-xs focus:outline-none"
              />
            </div>
          </div>

          {/* Line Items Table */}
          <div
            className="p-5 sm:p-6 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)]"
            style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <span className="text-xs font-bold text-[var(--text)] uppercase tracking-wider">
                Line Items &amp; Services
              </span>
              <button
                type="button"
                onClick={addItem}
                className="editorial-btn-secondary px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Item</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-12 gap-2 items-center bg-[var(--surface-2)] p-2.5 rounded-xl border border-[var(--border-soft)]"
                >
                  <div className="col-span-12 sm:col-span-6">
                    <input
                      type="text"
                      aria-label="Item description"
                      value={item.description}
                      onChange={(e) =>
                        updateItem(item.id, 'description', e.target.value)
                      }
                      placeholder="Item description or service rendered"
                      className="w-full px-3 py-2 rounded-lg bg-[var(--input)] border border-[var(--border-soft)] focus:border-[var(--border)] text-xs text-[var(--text)] focus:outline-none"
                    />
                  </div>
                  <div className="col-span-4 sm:col-span-2">
                    <input
                      type="number"
                      aria-label="Quantity"
                      min="1"
                      value={item.quantity}
                      onChange={(e) =>
                        updateItem(item.id, 'quantity', Number(e.target.value))
                      }
                      placeholder="Qty"
                      className="w-full px-2.5 py-2 rounded-lg bg-[var(--input)] border border-[var(--border-soft)] focus:border-[var(--border)] text-xs text-[var(--text)] font-mono text-center focus:outline-none"
                    />
                  </div>
                  <div className="col-span-6 sm:col-span-3">
                    <div className="flex items-center bg-[var(--input)] border border-[var(--border-soft)] focus-within:border-[var(--border)] rounded-lg px-2.5">
                      <span className="text-[var(--text-3)] text-xs font-mono shrink-0">
                        {currency}
                      </span>
                      <input
                        type="number"
                        aria-label="Rate"
                        min="0"
                        step="0.01"
                        value={item.rate}
                        onChange={(e) =>
                          updateItem(item.id, 'rate', Number(e.target.value))
                        }
                        placeholder="Rate"
                        className="w-full py-2 pl-1 bg-transparent text-xs text-[var(--text)] font-mono focus:outline-none text-right"
                      />
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      disabled={items.length <= 1}
                      aria-label="Remove line item"
                      className="p-2 rounded-lg text-[var(--text-2)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] disabled:opacity-30 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Financial Adjustments */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-6 pt-5 border-t border-[var(--border-soft)]">
              <div>
                <label
                  htmlFor="inv-notes"
                  className="text-xs font-semibold text-[var(--text-2)] block mb-1.5"
                >
                  Notes &amp; Payment Instructions
                </label>
                <textarea
                  id="inv-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full p-3 rounded-xl bg-[var(--input)] border border-[var(--border-soft)] focus:border-[var(--border)] text-[var(--text)] text-xs focus:outline-none"
                />
              </div>

              <div className="space-y-3 text-xs text-[var(--text-2)]">
                <div className="flex items-center justify-between">
                  <span>Subtotal:</span>
                  <span className="font-mono font-semibold text-[var(--text)]">
                    {currency}
                    {subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="inv-tax" className="flex items-center gap-2">
                    <span>Tax Rate (%):</span>
                    <input
                      id="inv-tax"
                      type="number"
                      min="0"
                      max="100"
                      value={taxRate}
                      onChange={(e) => setTaxRate(Number(e.target.value))}
                      className="w-16 px-2 py-1 rounded-lg bg-[var(--input)] border border-[var(--border-soft)] text-[var(--text)] text-xs text-right font-mono"
                    />
                  </label>
                  <span className="font-mono text-[var(--text)]">
                    {currency}
                    {taxAmount.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="inv-discount"
                    className="flex items-center gap-2"
                  >
                    <span>Discount:</span>
                    <input
                      id="inv-discount"
                      type="number"
                      min="0"
                      value={discount}
                      onChange={(e) => setDiscount(Number(e.target.value))}
                      className="w-20 px-2 py-1 rounded-lg bg-[var(--input)] border border-[var(--border-soft)] text-[var(--text)] text-xs text-right font-mono"
                    />
                  </label>
                  <span className="font-mono text-[var(--danger)]">
                    -{currency}
                    {discount.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[var(--border-soft)] text-sm">
                  <span className="font-bold text-[var(--text)]">
                    Grand Total:
                  </span>
                  <span className="font-bold font-mono text-[var(--accent)] text-base">
                    {currency}
                    {total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      }
      previewArea={
        <div
          className="w-full rounded-[20px] bg-[var(--surface)] border-[1.5px] border-[var(--border)] p-5 sm:p-6 flex flex-col"
          style={{ boxShadow: '5px 5px 0 var(--shadow-hard)' }}
        >
          <div className="flex items-center justify-between gap-2 mb-4">
            <span className="text-xs font-semibold text-[var(--text-2)] uppercase tracking-wider">
              Invoice A4 Summary
            </span>
            <span className="text-xs font-mono text-[var(--text-3)]">
              Vector PDF
            </span>
          </div>

          {/* Physical white paper preview well */}
          <div className="rounded-xl bg-[var(--surface-2)] p-3 sm:p-4 border border-[var(--border-soft)]">
            <div className="bg-[#ffffff] text-[#17140F] border border-[#17140F]/20 rounded-lg p-5 text-xs space-y-3 font-sans shadow-sm">
              <div className="flex justify-between gap-2 border-b border-[#17140F]/15 pb-3">
                <div className="min-w-0">
                  <h4 className="font-bold text-sm tracking-tight text-[#17140F] break-words">
                    {fromName || 'Company'}
                  </h4>
                  <p className="text-xs text-[#4A443B] break-all">
                    {fromEmail}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-bold text-[#C73E14]">
                    INVOICE
                  </span>
                  <p className="text-xs text-[#4A443B] font-mono">
                    {invoiceNumber}
                  </p>
                </div>
              </div>

              <div>
                <span className="text-xs uppercase font-bold text-[#5C564C] block">
                  Billed To
                </span>
                <strong className="text-[#17140F] block break-words">
                  {clientName || 'Client'}
                </strong>
                <p className="text-xs text-[#4A443B] break-all">
                  {clientEmail}
                </p>
              </div>

              <div className="border-t border-[#17140F]/15 pt-2.5 space-y-1.5">
                {items.slice(0, 3).map((it) => (
                  <div
                    key={it.id}
                    className="flex justify-between gap-2 text-xs"
                  >
                    <span className="truncate text-[#4A443B]">
                      {it.description}
                    </span>
                    <span className="font-mono font-semibold text-[#17140F] shrink-0">
                      {currency}
                      {(it.quantity * it.rate).toFixed(2)}
                    </span>
                  </div>
                ))}
                {items.length > 3 && (
                  <p className="text-xs text-[#5C564C] italic text-center">
                    +{items.length - 3} more items...
                  </p>
                )}
              </div>

              <div className="border-t border-[#17140F]/15 pt-2.5 flex justify-between font-bold text-xs">
                <span className="text-[#17140F]">Total Due:</span>
                <span className="text-[#2F6B4A] font-mono">
                  {currency}
                  {total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isGeneratingPdf}
            className="editorial-btn-primary mt-5 w-full py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>
              {isGeneratingPdf
                ? 'Building Vector PDF...'
                : 'Download Invoice PDF'}
            </span>
          </button>

          {user ? (
            <button
              type="button"
              onClick={handleSaveToOrg}
              disabled={isSavingToOrg}
              className="mt-2.5 w-full py-2.5 px-4 rounded-xl border-2 border-[var(--border)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--text)] flex items-center justify-center gap-2 hover:border-[var(--accent)] disabled:opacity-50 cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>
                {isSavingToOrg
                  ? 'Saving draft to organization...'
                  : activeOrg
                    ? `Save to ${activeOrg.name}`
                    : 'Save to organization'}
              </span>
            </button>
          ) : (
            <Link
              href="/login?next=/invoices"
              rel="nofollow"
              className="mt-2.5 w-full py-2.5 px-4 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--text-2)] flex items-center justify-center gap-2 hover:border-[var(--border)] hover:text-[var(--text)]"
            >
              <Building2 className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Log in to save to Organization &amp; track invoices</span>
            </Link>
          )}
          {saveErr && (
            <p className="text-xs text-[var(--danger)] text-center mt-2">{saveErr}</p>
          )}

          <p className="text-xs text-[var(--text-3)] text-center mt-3 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--success)]" aria-hidden="true" />
            <span>Standard A4 · Vector layout · Zero watermarks</span>
          </p>

          <div className="mt-4 pt-3.5 border-t border-[var(--border-soft)] text-center">
            <Link
              href="/tools/pdf-editor"
              className="theme-link text-xs font-semibold inline-flex items-center gap-1"
            >
              <span>Need to sign or annotate? Open in PDF Editor</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      }
      whyUseTitle="Clean Vector PDF Billing in Your Browser"
      whyUseIntro="Draft itemized client invoices with multi-currency totals, percentage tax rates, and discounts, then export a watermark-free A4 PDF built locally via pdf-lib."
      whyUseFeatures={[
        {
          title: 'Crisp Vector A4 Output',
          description:
            'Every invoice is compiled directly into selectable A4 vector typography instead of blurry screenshots, ready for email or print.',
        },
        {
          title: 'Multi-Currency & Tax Math',
          description:
            'Switch between USD, EUR, GBP, INR, CAD, and AUD while dynamically calculating itemized totals, percentage taxes, and discounts.',
        },
        {
          title: 'Private Client-Side Billing',
          description:
            'Company details, client addresses, and line-item rates stay inside your browser memory with zero remote database uploads.',
        },
      ]}
      idealWorkflowsTitle="Ideal Freelance & Business Workflows"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: 'Freelance Milestone Billing',
          description:
            'Send clean itemized project invoices with bank wire notes and net-14 due dates in seconds.',
        },
        {
          title: 'Consulting & Retainer Receipts',
          description:
            'Adjust hourly rates, quantities, and tax percentages dynamically and export an A4 PDF with zero branding watermarks.',
        },
        {
          title: 'Signed PDF Deliverables',
          description:
            'Generate your invoice PDF locally, then jump straight into ToolOut PDF Editor if you need to attach a signature.',
        },
      ]}
      faqs={[
        {
          question: 'Can I customize the currency and tax rates?',
          answer:
            'Yes. ToolOut supports USD ($), EUR (€), GBP (£), INR (₹), CAD ($), and AUD ($). You can configure any sales tax, VAT, or GST rate percentage as well as arbitrary line-item rates.',
        },
        {
          question: 'Are my client details or invoices saved on your servers?',
          answer:
            'No. Your financial documents, customer contact addresses, and rates are processed 100% locally in your browser memory and compiled into a PDF via pdf-lib. Nothing is ever uploaded to a remote database.',
        },
        {
          question: 'Can I sign or annotate the invoice PDF after downloading?',
          answer:
            'Yes. Open the exported PDF in ToolOut PDF Editor to add a handwritten signature, stamp, or custom annotations in your browser.',
        },
      ]}
      relatedToolIds={['upi-qr-generator', 'pdf-compressor', 'pdf-suite']}
    />
  );
}
