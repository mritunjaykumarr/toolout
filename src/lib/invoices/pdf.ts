import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { computeInvoiceTotals, type InvoiceLineInput, type TaxBreakdownRow } from './totals';

export interface InvoicePdfPayload {
  invoiceNumber: string;
  issueDate: string;
  dueDate?: string | null;
  currency: string;
  fromName: string;
  fromEmail?: string | null;
  fromAddress?: string | null;
  fromGstin?: string | null;
  clientName: string;
  clientEmail?: string | null;
  clientAddress?: string | null;
  clientGstin?: string | null;
  placeOfSupply?: string | null;
  items: InvoiceLineInput[];
  discount?: number;
  fallbackTaxRate?: number;
  notes?: string | null;
  taxBreakdown?: TaxBreakdownRow[];
  subtotal?: number;
  taxAmount?: number;
  total?: number;
  status?: string;
}

let cachedFonts: { regular: Uint8Array; bold: Uint8Array } | null = null;

async function loadUnicodeFontBytes(): Promise<{ regular: Uint8Array; bold: Uint8Array } | null> {
  if (cachedFonts) return cachedFonts;

  try {
    if (typeof window !== 'undefined') {
      const [regRes, boldRes] = await Promise.all([
        fetch('/fonts/NotoSans-Regular.ttf'),
        fetch('/fonts/NotoSans-Bold.ttf'),
      ]);
      if (!regRes.ok || !boldRes.ok) return null;
      cachedFonts = {
        regular: new Uint8Array(await regRes.arrayBuffer()),
        bold: new Uint8Array(await boldRes.arrayBuffer()),
      };
      return cachedFonts;
    }

    const fs = await import(/* webpackIgnore: true */ 'node:fs');
    const path = await import(/* webpackIgnore: true */ 'node:path');
    const regPath = path.resolve(process.cwd(), 'public/fonts/NotoSans-Regular.ttf');
    const boldPath = path.resolve(process.cwd(), 'public/fonts/NotoSans-Bold.ttf');
    if (!fs.existsSync(regPath) || !fs.existsSync(boldPath)) return null;
    cachedFonts = {
      regular: new Uint8Array(fs.readFileSync(regPath)),
      bold: new Uint8Array(fs.readFileSync(boldPath)),
    };
    return cachedFonts;
  } catch {
    return null;
  }
}

function currencyPrefix(currency: string, unicodeReady: boolean): string {
  const c = (currency || 'INR').toUpperCase();
  if (c === 'INR' || currency === '₹') return unicodeReady ? '₹' : 'Rs. ';
  if (c === 'USD' || currency === '$') return '$';
  if (c === 'EUR' || currency === '€') return unicodeReady ? '€' : 'EUR ';
  if (c === 'GBP' || currency === '£') return unicodeReady ? '£' : 'GBP ';
  return `${c} `;
}

function sanitizeFallback(text: string, unicodeReady: boolean): string {
  if (unicodeReady) return String(text || '');
  return String(text || '')
    .replace(/₹/g, 'Rs.')
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, ' ');
}

export function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const paragraphs = String(text || '').split(/\r?\n/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }

    const words = trimmed.split(/\s+/);
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        // Break single ultra-long token if wider than maxWidth
        if (font.widthOfTextAtSize(word, fontSize) > maxWidth) {
          let chunk = '';
          for (const ch of word) {
            if (font.widthOfTextAtSize(chunk + ch, fontSize) <= maxWidth) {
              chunk += ch;
            } else {
              if (chunk) lines.push(chunk);
              chunk = ch;
            }
          }
          current = chunk;
        } else {
          current = word;
        }
      }
    }
    if (current) lines.push(current);
  }

  return lines.length > 0 ? lines : [''];
}

function drawItemsTableHeader(page: PDFPage, y: number, fontBold: PDFFont): number {
  page.drawRectangle({ x: 50, y: y - 5, width: 495, height: 21, color: rgb(0.94, 0.93, 0.91) });
  page.drawText('DESCRIPTION', { x: 58, y: y + 2, size: 8, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
  page.drawText('HSN', { x: 268, y: y + 2, size: 8, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
  page.drawText('QTY', { x: 325, y: y + 2, size: 8, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
  page.drawText('RATE', { x: 372, y: y + 2, size: 8, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
  page.drawText('TAX', { x: 438, y: y + 2, size: 8, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
  page.drawText('AMOUNT', { x: 482, y: y + 2, size: 8, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
  return y - 22;
}

export async function generateInvoicePdfBytes(payload: InvoicePdfPayload): Promise<Uint8Array> {
  const computed = computeInvoiceTotals(payload.items, {
    discount: payload.discount,
    fallbackTaxRate: payload.fallbackTaxRate,
  });

  const subtotal = payload.subtotal ?? computed.subtotal;
  const taxAmount = payload.taxAmount ?? computed.taxAmount;
  const discount = payload.discount ?? computed.discount;
  const total = payload.total ?? computed.total;
  const taxBreakdown = payload.taxBreakdown?.length ? payload.taxBreakdown : computed.taxBreakdown;

  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);

  const fontBytes = await loadUnicodeFontBytes();
  let font: PDFFont;
  let fontBold: PDFFont;
  let unicodeReady = false;

  if (fontBytes) {
    font = await pdfDoc.embedFont(fontBytes.regular, { subset: true });
    fontBold = await pdfDoc.embedFont(fontBytes.bold, { subset: true });
    unicodeReady = true;
  } else {
    font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  }

  const ccy = currencyPrefix(payload.currency, unicodeReady);
  const safe = (t: string) => sanitizeFallback(t, unicodeReady);

  let page = pdfDoc.addPage([595.28, 841.89]); // A4
  const { height } = page.getSize();
  let y = height - 50;

  const ensureSpace = (needed: number, redrawTableHeader = false) => {
    if (y - needed >= 60) return;
    page = pdfDoc.addPage([595.28, 841.89]);
    y = height - 50;
    if (redrawTableHeader) {
      y = drawItemsTableHeader(page, y, fontBold);
    }
  };

  // Header
  page.drawText('INVOICE', { x: 50, y, size: 24, font: fontBold, color: rgb(0.1, 0.1, 0.1) });
  page.drawText(safe(`# ${payload.invoiceNumber}`), {
    x: 380,
    y,
    size: 13,
    font: fontBold,
    color: rgb(0.25, 0.25, 0.25),
  });

  if (payload.status && payload.status !== 'draft') {
    page.drawText(safe(`STATUS: ${payload.status.toUpperCase()}`), {
      x: 50,
      y: y - 18,
      size: 8.5,
      font: fontBold,
      color: payload.status === 'void' ? rgb(0.75, 0.15, 0.15) : rgb(0.18, 0.42, 0.29),
    });
  }

  y -= 32;
  page.drawText(safe(`Issue Date: ${payload.issueDate}`), { x: 380, y, size: 9, font, color: rgb(0.35, 0.35, 0.35) });
  y -= 13;
  if (payload.dueDate) {
    page.drawText(safe(`Due Date: ${payload.dueDate}`), { x: 380, y, size: 9, font, color: rgb(0.35, 0.35, 0.35) });
    y -= 13;
  }
  if (payload.placeOfSupply) {
    page.drawText(safe(`Place of Supply: ${payload.placeOfSupply}`), { x: 380, y, size: 8.5, font, color: rgb(0.35, 0.35, 0.35) });
    y -= 13;
  }

  y -= 14;
  const leftX = 50;
  const rightX = 305;

  page.drawText('FROM:', { x: leftX, y, size: 9.5, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
  page.drawText('BILL TO:', { x: rightX, y, size: 9.5, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
  y -= 15;

  const fromNameLines = wrapText(safe(payload.fromName), fontBold, 10, 230);
  const clientNameLines = wrapText(safe(payload.clientName), fontBold, 10, 230);
  const nameMax = Math.max(fromNameLines.length, clientNameLines.length);
  for (let i = 0; i < nameMax; i++) {
    if (fromNameLines[i]) page.drawText(fromNameLines[i], { x: leftX, y, size: 10, font: fontBold, color: rgb(0.1, 0.1, 0.1) });
    if (clientNameLines[i]) page.drawText(clientNameLines[i], { x: rightX, y, size: 10, font: fontBold, color: rgb(0.1, 0.1, 0.1) });
    y -= 13;
  }

  if (payload.fromEmail || payload.clientEmail) {
    if (payload.fromEmail) page.drawText(safe(payload.fromEmail), { x: leftX, y, size: 8.5, font, color: rgb(0.4, 0.4, 0.4) });
    if (payload.clientEmail) page.drawText(safe(payload.clientEmail), { x: rightX, y, size: 8.5, font, color: rgb(0.4, 0.4, 0.4) });
    y -= 13;
  }

  if (payload.fromGstin || payload.clientGstin) {
    if (payload.fromGstin) page.drawText(safe(`GSTIN: ${payload.fromGstin}`), { x: leftX, y, size: 8.5, font, color: rgb(0.3, 0.3, 0.3) });
    if (payload.clientGstin) page.drawText(safe(`GSTIN: ${payload.clientGstin}`), { x: rightX, y, size: 8.5, font, color: rgb(0.3, 0.3, 0.3) });
    y -= 13;
  }

  const fromLines = payload.fromAddress ? wrapText(safe(payload.fromAddress), font, 8.5, 230) : [];
  const clientLines = payload.clientAddress ? wrapText(safe(payload.clientAddress), font, 8.5, 230) : [];
  const maxAddr = Math.max(fromLines.length, clientLines.length);
  for (let i = 0; i < maxAddr; i++) {
    if (fromLines[i]) page.drawText(fromLines[i], { x: leftX, y, size: 8.5, font, color: rgb(0.4, 0.4, 0.4) });
    if (clientLines[i]) page.drawText(clientLines[i], { x: rightX, y, size: 8.5, font, color: rgb(0.4, 0.4, 0.4) });
    y -= 12;
  }

  y -= 16;
  y = drawItemsTableHeader(page, y, fontBold);

  // Line items with wrapped description & dynamic row height
  for (const item of payload.items) {
    const descLines = wrapText(safe(item.description || ''), font, 8.8, 200);
    const rowHeight = Math.max(20, descLines.length * 12 + 8);
    ensureSpace(rowHeight + 10, true);

    const lineAmt = Number(item.quantity || 0) * Number(item.rate || 0);
    const tRate = item.tax_rate ?? payload.fallbackTaxRate ?? 0;

    descLines.forEach((ln, idx) => {
      page.drawText(ln, { x: 58, y: y - idx * 12, size: 8.8, font, color: rgb(0.1, 0.1, 0.1) });
    });

    page.drawText(safe((item.hsn_sac || '-').slice(0, 10)), { x: 268, y, size: 8.5, font, color: rgb(0.35, 0.35, 0.35) });
    page.drawText(String(item.quantity), { x: 325, y, size: 8.8, font, color: rgb(0.2, 0.2, 0.2) });
    page.drawText(safe(`${ccy}${Number(item.rate || 0).toFixed(2)}`), { x: 372, y, size: 8.8, font, color: rgb(0.2, 0.2, 0.2) });
    page.drawText(`${tRate}%`, { x: 438, y, size: 8.5, font, color: rgb(0.35, 0.35, 0.35) });
    page.drawText(safe(`${ccy}${lineAmt.toFixed(2)}`), { x: 482, y, size: 8.8, font: fontBold, color: rgb(0.1, 0.1, 0.1) });

    const lineY = y - (descLines.length - 1) * 12 - 6;
    page.drawLine({ start: { x: 50, y: lineY }, end: { x: 545, y: lineY }, thickness: 0.5, color: rgb(0.9, 0.9, 0.9) });
    y -= rowHeight;
  }

  // GST Breakdown table (when taxes > 0)
  const nonZeroTaxes = taxBreakdown.filter((r) => r.total_tax > 0);
  if (nonZeroTaxes.length > 0) {
    ensureSpace(45 + nonZeroTaxes.length * 16, false);
    y -= 10;
    page.drawText('GST / TAX BREAKDOWN', { x: 50, y, size: 8.5, font: fontBold, color: rgb(0.25, 0.25, 0.25) });
    y -= 15;
    page.drawRectangle({ x: 50, y: y - 4, width: 495, height: 18, color: rgb(0.95, 0.94, 0.92) });
    page.drawText('RATE', { x: 58, y: y + 1, size: 7.5, font: fontBold, color: rgb(0.3, 0.3, 0.3) });
    page.drawText('TAXABLE', { x: 120, y: y + 1, size: 7.5, font: fontBold, color: rgb(0.3, 0.3, 0.3) });
    page.drawText('CGST', { x: 220, y: y + 1, size: 7.5, font: fontBold, color: rgb(0.3, 0.3, 0.3) });
    page.drawText('SGST', { x: 300, y: y + 1, size: 7.5, font: fontBold, color: rgb(0.3, 0.3, 0.3) });
    page.drawText('IGST', { x: 380, y: y + 1, size: 7.5, font: fontBold, color: rgb(0.3, 0.3, 0.3) });
    page.drawText('TOTAL TAX', { x: 468, y: y + 1, size: 7.5, font: fontBold, color: rgb(0.3, 0.3, 0.3) });
    y -= 18;

    for (const row of nonZeroTaxes) {
      page.drawText(`${row.tax_rate}%`, { x: 58, y, size: 8.2, font, color: rgb(0.2, 0.2, 0.2) });
      page.drawText(safe(`${ccy}${row.taxable.toFixed(2)}`), { x: 120, y, size: 8.2, font, color: rgb(0.2, 0.2, 0.2) });
      page.drawText(safe(`${ccy}${row.cgst.toFixed(2)}`), { x: 220, y, size: 8.2, font, color: rgb(0.2, 0.2, 0.2) });
      page.drawText(safe(`${ccy}${row.sgst.toFixed(2)}`), { x: 300, y, size: 8.2, font, color: rgb(0.2, 0.2, 0.2) });
      page.drawText(safe(`${ccy}${row.igst.toFixed(2)}`), { x: 380, y, size: 8.2, font, color: rgb(0.2, 0.2, 0.2) });
      page.drawText(safe(`${ccy}${row.total_tax.toFixed(2)}`), { x: 468, y, size: 8.2, font: fontBold, color: rgb(0.1, 0.1, 0.1) });
      y -= 15;
    }
  }

  // Totals block
  ensureSpace(95, false);
  y -= 14;
  const totalsX = 350;
  page.drawText('Subtotal:', { x: totalsX, y, size: 9, font, color: rgb(0.4, 0.4, 0.4) });
  page.drawText(safe(`${ccy}${Number(subtotal).toFixed(2)}`), { x: 470, y, size: 9, font, color: rgb(0.2, 0.2, 0.2) });
  y -= 15;

  if (taxAmount > 0) {
    page.drawText('Total Tax:', { x: totalsX, y, size: 9, font, color: rgb(0.4, 0.4, 0.4) });
    page.drawText(safe(`${ccy}${Number(taxAmount).toFixed(2)}`), { x: 470, y, size: 9, font, color: rgb(0.2, 0.2, 0.2) });
    y -= 15;
  }

  if (discount > 0) {
    page.drawText('Discount:', { x: totalsX, y, size: 9, font, color: rgb(0.4, 0.4, 0.4) });
    page.drawText(safe(`-${ccy}${Number(discount).toFixed(2)}`), { x: 470, y, size: 9, font, color: rgb(0.75, 0.15, 0.15) });
    y -= 15;
  }

  page.drawRectangle({ x: totalsX - 10, y: y - 6, width: 205, height: 24, color: rgb(0.95, 0.93, 0.9) });
  page.drawText('Total Due:', { x: totalsX, y: y + 2, size: 10, font: fontBold, color: rgb(0.1, 0.1, 0.1) });
  page.drawText(safe(`${ccy}${Number(total).toFixed(2)}`), { x: 470, y: y + 2, size: 10.5, font: fontBold, color: rgb(0.78, 0.24, 0.08) });

  // Wrapped Notes across pages if needed
  if (payload.notes) {
    y -= 34;
    ensureSpace(30, false);
    page.drawText('NOTES:', { x: 50, y, size: 8.5, font: fontBold, color: rgb(0.3, 0.3, 0.3) });
    y -= 14;
    const noteLines = wrapText(safe(payload.notes), font, 8.5, 495);
    for (const ln of noteLines) {
      ensureSpace(16, false);
      if (ln) page.drawText(ln, { x: 50, y, size: 8.5, font, color: rgb(0.4, 0.4, 0.4) });
      y -= 12;
    }
  }

  return pdfDoc.save();
}

export function triggerPdfDownload(bytes: Uint8Array, filename: string): void {
  const blob = new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
