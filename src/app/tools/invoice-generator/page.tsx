"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft, Download, Plus, Trash2, FileText,
  DollarSign, Sparkles, Building2, Calendar,
  Receipt, RefreshCw, Check
} from "lucide-react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import AdSlot from "@/components/AdSlot";

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export default function InvoiceGeneratorPage() {
  // Invoice Meta
  const [invoiceNumber, setInvoiceNumber] = useState("INV-2026-001");
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split("T")[0]);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [currency, setCurrency] = useState("$");

  // Sender / From Details
  const [fromName, setFromName] = useState("Apex Digital Studio");
  const [fromEmail, setFromEmail] = useState("billing@apexdigital.com");
  const [fromAddress, setFromAddress] = useState("100 Innovation Parkway, Suite 400\nSan Francisco, CA 94105");

  // Client / Bill To Details
  const [clientName, setClientName] = useState("Acme Global Corp");
  const [clientEmail, setClientEmail] = useState("accounts@acmeglobal.com");
  const [clientAddress, setClientAddress] = useState("742 Evergreen Terrace\nAustin, TX 78701");

  // Items
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: "1", description: "Full-Stack Web Application Architecture & Design", quantity: 1, rate: 2500 },
    { id: "2", description: "API Integration & Next.js Performance Optimization", quantity: 24, rate: 85 },
    { id: "3", description: "Client-side PDF & Media Processing Pipeline", quantity: 1, rate: 1200 },
  ]);

  // Financial calculations
  const [taxRate, setTaxRate] = useState(8);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState("Payment due within 14 days of issue date. Bank wire details: Routing #021000021, Account #894572810.");

  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Computed Totals
  const subtotal = useMemo(() => {
    return items.reduce((acc, item) => acc + (item.quantity * item.rate), 0);
  }, [items]);

  const taxAmount = useMemo(() => {
    return (subtotal * (taxRate / 100));
  }, [subtotal, taxRate]);

  const total = useMemo(() => {
    return Math.max(0, subtotal + taxAmount - discount);
  }, [subtotal, taxAmount, discount]);

  // Line Item actions
  const addItem = () => {
    setItems([
      ...items,
      { id: String(Date.now()), description: "New Consulting Service", quantity: 1, rate: 100 },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    setItems(items.filter((item) => item.id !== id));
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          return { ...item, [field]: value };
        }
        return item;
      })
    );
  };

  // Generate Vector PDF via pdf-lib
  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([595.28, 841.89]); // Standard A4
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      const { height } = page.getSize();
      let y = height - 50;

      // Header Banner
      page.drawText("INVOICE", {
        x: 50,
        y: y,
        size: 24,
        font: fontBold,
        color: rgb(0.1, 0.1, 0.1),
      });

      page.drawText(`# ${invoiceNumber}`, {
        x: 400,
        y: y,
        size: 14,
        font: fontBold,
        color: rgb(0.3, 0.3, 0.3),
      });

      y -= 35;

      // Dates
      page.drawText(`Issue Date: ${issueDate}`, { x: 400, y: y, size: 9, font, color: rgb(0.4, 0.4, 0.4) });
      y -= 14;
      page.drawText(`Due Date: ${dueDate}`, { x: 400, y: y, size: 9, font, color: rgb(0.4, 0.4, 0.4) });

      y -= 25;

      // From & Bill To Columns
      const leftColX = 50;
      const rightColX = 300;

      page.drawText("FROM:", { x: leftColX, y: y, size: 10, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
      page.drawText("BILL TO:", { x: rightColX, y: y, size: 10, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
      y -= 16;

      page.drawText(fromName, { x: leftColX, y: y, size: 10, font: fontBold, color: rgb(0.1, 0.1, 0.1) });
      page.drawText(clientName, { x: rightColX, y: y, size: 10, font: fontBold, color: rgb(0.1, 0.1, 0.1) });
      y -= 14;

      page.drawText(fromEmail, { x: leftColX, y: y, size: 9, font, color: rgb(0.4, 0.4, 0.4) });
      page.drawText(clientEmail, { x: rightColX, y: y, size: 9, font, color: rgb(0.4, 0.4, 0.4) });
      y -= 14;

      const fromAddrLines = fromAddress.split("\n");
      const clientAddrLines = clientAddress.split("\n");
      const maxAddrLines = Math.max(fromAddrLines.length, clientAddrLines.length);

      for (let i = 0; i < maxAddrLines; i++) {
        if (fromAddrLines[i]) {
          page.drawText(fromAddrLines[i], { x: leftColX, y: y, size: 9, font, color: rgb(0.4, 0.4, 0.4) });
        }
        if (clientAddrLines[i]) {
          page.drawText(clientAddrLines[i], { x: rightColX, y: y, size: 9, font, color: rgb(0.4, 0.4, 0.4) });
        }
        y -= 13;
      }

      y -= 20;

      // Table Header
      page.drawRectangle({
        x: 50,
        y: y - 5,
        width: 495,
        height: 22,
        color: rgb(0.94, 0.94, 0.94),
      });

      page.drawText("DESCRIPTION", { x: 60, y: y + 2, size: 8, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
      page.drawText("QTY", { x: 330, y: y + 2, size: 8, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
      page.drawText("RATE", { x: 390, y: y + 2, size: 8, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
      page.drawText("AMOUNT", { x: 470, y: y + 2, size: 8, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
      y -= 24;

      // Table Items
      for (const item of items) {
        const itemTotal = item.quantity * item.rate;
        page.drawText(item.description.slice(0, 45), { x: 60, y: y, size: 9, font, color: rgb(0.1, 0.1, 0.1) });
        page.drawText(String(item.quantity), { x: 330, y: y, size: 9, font, color: rgb(0.2, 0.2, 0.2) });
        page.drawText(`${currency}${item.rate.toFixed(2)}`, { x: 390, y: y, size: 9, font, color: rgb(0.2, 0.2, 0.2) });
        page.drawText(`${currency}${itemTotal.toFixed(2)}`, { x: 470, y: y, size: 9, font: fontBold, color: rgb(0.1, 0.1, 0.1) });

        // horizontal separator line
        page.drawLine({
          start: { x: 50, y: y - 6 },
          end: { x: 545, y: y - 6 },
          thickness: 0.5,
          color: rgb(0.9, 0.9, 0.9),
        });

        y -= 22;
      }

      y -= 15;

      // Totals Box (Right aligned)
      const totalsX = 350;
      page.drawText("Subtotal:", { x: totalsX, y: y, size: 9, font, color: rgb(0.4, 0.4, 0.4) });
      page.drawText(`${currency}${subtotal.toFixed(2)}`, { x: 470, y: y, size: 9, font, color: rgb(0.2, 0.2, 0.2) });
      y -= 16;

      if (taxRate > 0) {
        page.drawText(`Tax (${taxRate}%):`, { x: totalsX, y: y, size: 9, font, color: rgb(0.4, 0.4, 0.4) });
        page.drawText(`${currency}${taxAmount.toFixed(2)}`, { x: 470, y: y, size: 9, font, color: rgb(0.2, 0.2, 0.2) });
        y -= 16;
      }

      if (discount > 0) {
        page.drawText("Discount:", { x: totalsX, y: y, size: 9, font, color: rgb(0.4, 0.4, 0.4) });
        page.drawText(`-${currency}${discount.toFixed(2)}`, { x: 470, y: y, size: 9, font, color: rgb(0.8, 0.2, 0.2) });
        y -= 16;
      }

      page.drawRectangle({
        x: totalsX - 10,
        y: y - 6,
        width: 205,
        height: 24,
        color: rgb(0.92, 0.96, 1.0),
      });

      page.drawText("Total Due:", { x: totalsX, y: y + 2, size: 10, font: fontBold, color: rgb(0.1, 0.2, 0.6) });
      page.drawText(`${currency}${total.toFixed(2)}`, { x: 470, y: y + 2, size: 11, font: fontBold, color: rgb(0.1, 0.2, 0.6) });

      // Notes & Terms
      if (notes) {
        y -= 50;
        page.drawText("NOTES & PAYMENT INSTRUCTIONS:", { x: 50, y: y, size: 8, font: fontBold, color: rgb(0.4, 0.4, 0.4) });
        y -= 14;
        const noteLines = notes.split("\n");
        for (const line of noteLines) {
          page.drawText(line.slice(0, 85), { x: 50, y: y, size: 8, font, color: rgb(0.3, 0.3, 0.3) });
          y -= 12;
        }
      }

      // Footer
      page.drawText("Generated via ToolOut (toolout.online) • 100% Free & Private", {
        x: 160,
        y: 25,
        size: 7,
        font,
        color: rgb(0.6, 0.6, 0.6),
      });

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Invoice-${invoiceNumber}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="tool-screen">
      <AdSlot id="toolout-invoice-top" format="horizontal" />

      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">Invoice & Receipt Maker</span>
      </div>

      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-500/10 text-amber-400 text-xs font-medium mb-3 border border-amber-500/20">
          <Receipt className="w-3.5 h-3.5" />
          <span>Vector PDF Billing Engine</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          Free Online Invoice & Receipt Generator
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl">
          Create professional client invoices, calculate taxes, and export crisp print-ready vector PDFs.
          100% free with zero watermarks and zero server uploads.
        </p>
      </div>

      {/* Invoice Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        {/* Editor Form */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Metadata Row */}
          <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-5">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Invoice Number</label>
                <input
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-white/10 text-zinc-100 text-xs font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-white/10 text-zinc-100 text-xs focus:outline-none focus:border-amber-500"
                >
                  <option value="$">USD ($)</option>
                  <option value="EUR ">EUR (€)</option>
                  <option value="GBP ">GBP (£)</option>
                  <option value="INR ">INR (₹)</option>
                  <option value="CAD ">CAD ($)</option>
                  <option value="AUD ">AUD ($)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Issue Date</label>
                <input
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-white/10 text-zinc-100 text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-white/10 text-zinc-100 text-xs focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          {/* Parties: From & Bill To */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-5 space-y-3">
              <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider block">
                Your Company / Sender
              </span>
              <input
                type="text"
                value={fromName}
                onChange={(e) => setFromName(e.target.value)}
                placeholder="Business Name"
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-white/10 text-zinc-100 text-xs focus:outline-none focus:border-amber-500"
              />
              <input
                type="email"
                value={fromEmail}
                onChange={(e) => setFromEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-white/10 text-zinc-100 text-xs focus:outline-none focus:border-amber-500"
              />
              <textarea
                value={fromAddress}
                onChange={(e) => setFromAddress(e.target.value)}
                placeholder="Business Street Address & Country"
                rows={2}
                className="w-full p-2.5 rounded-lg bg-zinc-950 border border-white/10 text-zinc-100 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-5 space-y-3">
              <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider block">
                Bill To / Client
              </span>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Client / Company Name"
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-white/10 text-zinc-100 text-xs focus:outline-none focus:border-amber-500"
              />
              <input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="Client Contact Email"
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-white/10 text-zinc-100 text-xs focus:outline-none focus:border-amber-500"
              />
              <textarea
                value={clientAddress}
                onChange={(e) => setClientAddress(e.target.value)}
                placeholder="Client Physical or Billing Address"
                rows={2}
                className="w-full p-2.5 rounded-lg bg-zinc-950 border border-white/10 text-zinc-100 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Line Items Table */}
          <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-zinc-200 uppercase tracking-wider">
                Line Items & Services
              </span>
              <button
                onClick={addItem}
                className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-medium flex items-center gap-1 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Item</span>
              </button>
            </div>

            <div className="space-y-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-12 gap-2 items-center bg-zinc-950/60 p-2.5 rounded-lg border border-white/5"
                >
                  <div className="col-span-12 sm:col-span-6">
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => updateItem(item.id, "description", e.target.value)}
                      placeholder="Item description or service rendered"
                      className="w-full px-2.5 py-1.5 rounded bg-zinc-900 border border-white/10 text-xs text-zinc-200 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="col-span-4 sm:col-span-2">
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateItem(item.id, "quantity", Number(e.target.value))}
                      placeholder="Qty"
                      className="w-full px-2.5 py-1.5 rounded bg-zinc-900 border border-white/10 text-xs text-zinc-200 font-mono text-center focus:outline-none"
                    />
                  </div>
                  <div className="col-span-5 sm:col-span-3">
                    <div className="flex items-center bg-zinc-900 border border-white/10 rounded px-2">
                      <span className="text-zinc-500 text-xs font-mono">{currency}</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.rate}
                        onChange={(e) => updateItem(item.id, "rate", Number(e.target.value))}
                        placeholder="Rate"
                        className="w-full p-1.5 bg-transparent text-xs text-zinc-200 font-mono focus:outline-none text-right"
                      />
                    </div>
                  </div>
                  <div className="col-span-3 sm:col-span-1 flex justify-end">
                    <button
                      onClick={() => removeItem(item.id)}
                      disabled={items.length <= 1}
                      className="p-1.5 rounded hover:bg-rose-500/20 text-zinc-500 hover:text-rose-400 disabled:opacity-20 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Financial Adjustments */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-4 border-t border-white/5">
              <div>
                <label className="text-xs font-semibold text-zinc-400 block mb-1">Notes & Payment Instructions</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full p-2.5 rounded-lg bg-zinc-950 border border-white/10 text-zinc-200 text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-2.5 text-xs text-zinc-300">
                <div className="flex items-center justify-between">
                  <span>Subtotal:</span>
                  <span className="font-mono font-semibold">{currency}{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span>Tax Rate (%):</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={taxRate}
                      onChange={(e) => setTaxRate(Number(e.target.value))}
                      className="w-14 px-1.5 py-0.5 rounded bg-zinc-950 border border-white/10 text-xs text-right font-mono"
                    />
                  </div>
                  <span className="font-mono">{currency}{taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span>Discount:</span>
                    <input
                      type="number"
                      min="0"
                      value={discount}
                      onChange={(e) => setDiscount(Number(e.target.value))}
                      className="w-16 px-1.5 py-0.5 rounded bg-zinc-950 border border-white/10 text-xs text-right font-mono"
                    />
                  </div>
                  <span className="font-mono text-rose-400">-{currency}{discount.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-white/10 text-sm">
                  <span className="font-bold text-white">Grand Total:</span>
                  <span className="font-bold font-mono text-amber-400 text-base">{currency}{total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Live Preview & Download Panel */}
        <div className="lg:col-span-4 flex flex-col items-center">
          <div className="sticky top-6 w-full max-w-sm bg-zinc-900/80 border border-white/10 rounded-2xl p-6 shadow-2xl flex flex-col">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-4">
              Invoice PDF Summary
            </span>

            <div className="bg-white text-zinc-900 rounded-xl p-5 shadow-inner text-xs space-y-3 font-sans">
              <div className="flex justify-between border-b pb-2">
                <div>
                  <h4 className="font-bold text-sm tracking-tight">{fromName || "Company"}</h4>
                  <p className="text-[10px] text-zinc-500">{fromEmail}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-amber-600">INVOICE</span>
                  <p className="text-[10px] text-zinc-500 font-mono">{invoiceNumber}</p>
                </div>
              </div>

              <div className="text-[11px]">
                <span className="text-[10px] uppercase font-bold text-zinc-400 block">Billed To</span>
                <strong className="text-zinc-800">{clientName || "Client"}</strong>
                <p className="text-[10px] text-zinc-500">{clientEmail}</p>
              </div>

              <div className="border-t pt-2 space-y-1">
                {items.slice(0, 3).map((it) => (
                  <div key={it.id} className="flex justify-between text-[10px]">
                    <span className="truncate max-w-[140px] text-zinc-700">{it.description}</span>
                    <span className="font-mono font-medium">{currency}{(it.quantity * it.rate).toFixed(2)}</span>
                  </div>
                ))}
                {items.length > 3 && (
                  <p className="text-[9px] text-zinc-400 italic text-center">+{items.length - 3} more items...</p>
                )}
              </div>

              <div className="border-t pt-2 flex justify-between font-bold text-xs">
                <span>Total Due:</span>
                <span className="text-emerald-700 font-mono">{currency}{total.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="mt-6 w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-semibold text-sm flex items-center justify-center gap-2 shadow-lg transition disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{isGeneratingPdf ? "Building Vector PDF..." : "Download Invoice PDF"}</span>
            </button>

            <p className="text-[11px] text-zinc-500 text-center mt-3">
              Standard A4 • Clean vector layout • Zero watermarks
            </p>

            <div className="mt-4 pt-3 border-t border-white/5 text-center">
              <Link
                href="/tools/pdf-editor"
                className="text-xs text-zinc-400 hover:text-amber-400 transition-colors inline-flex items-center gap-1"
              >
                <span>Need to sign or annotate this invoice?</span>
                <span className="underline font-medium">Open in Free PDF Editor &rarr;</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* SEO FAQ Section */}
      <div className="border-t border-white/10 pt-10 mt-10">
        <h2 className="text-xl font-bold text-white mb-6">Frequently Asked Questions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div className="bg-zinc-900/40 border border-white/5 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-2">Can I customize the currency and tax rates?</h3>
            <p className="text-zinc-400 leading-relaxed text-xs">
              Yes. ToolOut supports USD ($), EUR (€), GBP (£), INR (₹), CAD ($), and AUD ($). You can configure any sales tax, VAT, or GST rate percentage as well as arbitrary line-item rates.
            </p>
          </div>
          <div className="bg-zinc-900/40 border border-white/5 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-2">Are my client details or invoices saved on your servers?</h3>
            <p className="text-zinc-400 leading-relaxed text-xs">
              No. Your financial documents, customer contact addresses, and rates are processed 100% locally in your browser memory and compiled into a PDF via WebAssembly. Nothing is ever uploaded to a remote database.
            </p>
          </div>
        </div>
      </div>

      <AdSlot id="toolout-invoice-bottom" format="horizontal" />
    </div>
  );
}
