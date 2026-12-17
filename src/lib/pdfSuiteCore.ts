import { PDFDocument, rgb, degrees, StandardFonts } from "pdf-lib";
import mammoth from "mammoth";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { loadPdfJs } from "./pdfEditorCore";

export interface PdfMetadata {
  pageCount: number;
  title?: string;
  author?: string;
  subject?: string;
  creator?: string;
  producer?: string;
  creationDate?: Date;
  modificationDate?: Date;
  fileSizeBytes: number;
}

/**
 * Merge multiple PDF files into one in the specified order
 */
export async function mergePdfFiles(files: File[]): Promise<{ blob: Blob; url: string; pageCount: number }> {
  const mergedPdf = await PDFDocument.create();

  for (const file of files) {
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const copiedPages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }

  const mergedBytes = await mergedPdf.save();
  const blob = new Blob([mergedBytes as unknown as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);

  return { blob, url, pageCount: mergedPdf.getPageCount() };
}

/**
 * Split / Extract specific pages from a PDF
 * @param pageRangeStr e.g. "1, 3-5, 8" (1-indexed)
 */
export async function splitPdfFile(
  file: File,
  pageRangeStr: string
): Promise<{ blob: Blob; url: string; extractedPagesCount: number }> {
  const arrayBuffer = await file.arrayBuffer();
  const sourcePdf = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
  const totalPages = sourcePdf.getPageCount();

  const targetIndices = parsePageRanges(pageRangeStr, totalPages);
  if (targetIndices.length === 0) {
    throw new Error(`Invalid page range. The document has ${totalPages} pages.`);
  }

  const newPdf = await PDFDocument.create();
  const copiedPages = await newPdf.copyPages(sourcePdf, targetIndices);
  copiedPages.forEach((page) => newPdf.addPage(page));

  const bytes = await newPdf.save();
  const blob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);

  return { blob, url, extractedPagesCount: targetIndices.length };
}

/**
 * Convert Multiple Images (JPG, PNG) to a Multi-Page PDF Document
 */
export async function convertImagesToPdf(
  imageFiles: File[],
  pageSize: "fit" | "a4" = "fit"
): Promise<{ blob: Blob; url: string; pageCount: number }> {
  const pdfDoc = await PDFDocument.create();

  for (const file of imageFiles) {
    const arrayBuffer = await file.arrayBuffer();
    const isPng = file.type.includes("png") || file.name.toLowerCase().endsWith(".png");

    let embeddedImage;
    try {
      if (isPng) {
        embeddedImage = await pdfDoc.embedPng(arrayBuffer);
      } else {
        embeddedImage = await pdfDoc.embedJpg(arrayBuffer);
      }
    } catch {
      // Fallback attempt opposite format if headers differ
      try {
        embeddedImage = isPng
          ? await pdfDoc.embedJpg(arrayBuffer)
          : await pdfDoc.embedPng(arrayBuffer);
      } catch (e) {
        continue;
      }
    }

    if (!embeddedImage) continue;

    const { width, height } = embeddedImage;

    if (pageSize === "a4") {
      // A4 is 595.28 x 841.89 points
      const a4Width = 595.28;
      const a4Height = 841.89;
      const page = pdfDoc.addPage([a4Width, a4Height]);
      const scale = Math.min((a4Width - 40) / width, (a4Height - 40) / height);
      const scaledWidth = width * scale;
      const scaledHeight = height * scale;
      page.drawImage(embeddedImage, {
        x: (a4Width - scaledWidth) / 2,
        y: (a4Height - scaledHeight) / 2,
        width: scaledWidth,
        height: scaledHeight,
      });
    } else {
      // Fit page exactly to image resolution
      const page = pdfDoc.addPage([width, height]);
      page.drawImage(embeddedImage, {
        x: 0,
        y: 0,
        width,
        height,
      });
    }
  }

  if (pdfDoc.getPageCount() === 0) {
    throw new Error("No valid JPG or PNG images could be embedded into the PDF.");
  }

  const bytes = await pdfDoc.save();
  const blob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);

  return { blob, url, pageCount: pdfDoc.getPageCount() };
}

/**
 * Rotate all or selected pages by specified degrees (90, 180, 270)
 */
export async function rotatePdfPages(
  file: File,
  rotationAngle: 90 | 180 | 270
): Promise<{ blob: Blob; url: string }> {
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();

  for (const page of pages) {
    const currentRotation = page.getRotation().angle;
    page.setRotation(degrees((currentRotation + rotationAngle) % 360));
  }

  const bytes = await pdfDoc.save();
  const blob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);

  return { blob, url };
}

/**
 * Add customizable watermark text across all pages
 */
export async function watermarkPdf(
  file: File,
  text: string,
  options: {
    opacity?: number;
    fontSize?: number;
    color?: { r: number; g: number; b: number };
  } = {}
): Promise<{ blob: Blob; url: string }> {
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const opacity = options.opacity ?? 0.25;
  const fontSize = options.fontSize ?? 48;
  const color = options.color ? rgb(options.color.r, options.color.g, options.color.b) : rgb(0.5, 0.5, 0.5);

  for (const page of pages) {
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(text, fontSize);
    const textHeight = font.heightAtSize(fontSize);

    page.drawText(text, {
      x: width / 2 - textWidth / 2,
      y: height / 2 - textHeight / 2,
      size: fontSize,
      font,
      color,
      opacity,
      rotate: degrees(45),
    });
  }

  const bytes = await pdfDoc.save();
  const blob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);

  return { blob, url };
}

/**
 * Add footer page numbering (e.g. Page 1 of N)
 */
export async function addPageNumbersToPdf(
  file: File
): Promise<{ blob: Blob; url: string }> {
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const total = pages.length;

  pages.forEach((page, index) => {
    const { width } = page.getSize();
    const pageNumText = `Page ${index + 1} of ${total}`;
    const textWidth = font.widthOfTextAtSize(pageNumText, 10);

    page.drawText(pageNumText, {
      x: width / 2 - textWidth / 2,
      y: 20,
      size: 10,
      font,
      color: rgb(0.3, 0.3, 0.3),
    });
  });

  const bytes = await pdfDoc.save();
  const blob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);

  return { blob, url };
}

/**
 * Delete specific pages from PDF
 */
export async function deletePagesFromPdf(
  file: File,
  pagesToDeleteStr: string
): Promise<{ blob: Blob; url: string; remainingCount: number }> {
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
  const total = pdfDoc.getPageCount();

  const toDelete = parsePageRanges(pagesToDeleteStr, total);
  const toDeleteSet = new Set(toDelete);

  const remainingIndices = Array.from({ length: total }, (_, i) => i).filter((i) => !toDeleteSet.has(i));
  if (remainingIndices.length === 0) {
    throw new Error("Cannot delete all pages. At least one page must remain.");
  }

  const newPdf = await PDFDocument.create();
  const copied = await newPdf.copyPages(pdfDoc, remainingIndices);
  copied.forEach((page) => newPdf.addPage(page));

  const bytes = await newPdf.save();
  const blob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);

  return { blob, url, remainingCount: remainingIndices.length };
}

/**
 * Extract document metadata & page stats
 */
export async function inspectPdfMetadata(file: File): Promise<PdfMetadata> {
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });

  return {
    pageCount: pdfDoc.getPageCount(),
    title: pdfDoc.getTitle(),
    author: pdfDoc.getAuthor(),
    subject: pdfDoc.getSubject(),
    creator: pdfDoc.getCreator(),
    producer: pdfDoc.getProducer(),
    creationDate: pdfDoc.getCreationDate(),
    modificationDate: pdfDoc.getModificationDate(),
    fileSizeBytes: file.size,
  };
}

/**
 * Utility: Parse page range string (1-indexed) into 0-indexed indices array
 * Example: "1, 3-5, 7" -> [0, 2, 3, 4, 6]
 */
function parsePageRanges(rangeStr: string, maxPages: number): number[] {
  const indices: number[] = [];
  const parts = rangeStr.split(",").map((s) => s.trim());

  for (const part of parts) {
    if (!part) continue;
    if (part.includes("-")) {
      const [startStr, endStr] = part.split("-").map((s) => s.trim());
      const start = parseInt(startStr, 10);
      const end = parseInt(endStr, 10);
      if (!isNaN(start) && !isNaN(end)) {
        for (let i = Math.max(1, start); i <= Math.min(maxPages, end); i++) {
          if (!indices.includes(i - 1)) indices.push(i - 1);
        }
      }
    } else {
      const page = parseInt(part, 10);
      if (!isNaN(page) && page >= 1 && page <= maxPages) {
        if (!indices.includes(page - 1)) indices.push(page - 1);
      }
    }
  }

  return indices.sort((a, b) => a - b);
}

/**
 * Convert Microsoft Word (.docx) to PDF
 */
export async function convertWordToPdf(file: File): Promise<{ blob: Blob; url: string; pageCount: number }> {
  const arrayBuffer = await file.arrayBuffer();
  const { value: rawText } = await mammoth.extractRawText({ arrayBuffer });

  if (!rawText.trim()) {
    throw new Error("The selected Word document appears to be empty or contains no extractable text.");
  }

  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const pageWidth = 595.28; // Standard A4 width in points
  const pageHeight = 841.89; // Standard A4 height in points
  const margin = 48;
  const contentWidth = pageWidth - margin * 2;
  const fontSize = 11;
  const lineHeight = 16;

  let currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
  let currentY = pageHeight - margin;

  // Split text into paragraphs
  const paragraphs = rawText.split(/\r?\n\r?\n|\r\n|\n/);

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      currentY -= lineHeight * 0.6;
      continue;
    }

    // Line wrapping calculation
    const words = trimmed.split(/\s+/);
    let currentLine = "";

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const testWidth = font.widthOfTextAtSize(testLine, fontSize);

      if (testWidth > contentWidth) {
        if (currentY < margin + lineHeight) {
          currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
          currentY = pageHeight - margin;
        }
        currentPage.drawText(currentLine, {
          x: margin,
          y: currentY,
          size: fontSize,
          font,
          color: rgb(0.1, 0.1, 0.1),
        });
        currentY -= lineHeight;
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }

    if (currentLine) {
      if (currentY < margin + lineHeight) {
        currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
        currentY = pageHeight - margin;
      }
      currentPage.drawText(currentLine, {
        x: margin,
        y: currentY,
        size: fontSize,
        font,
        color: rgb(0.1, 0.1, 0.1),
      });
      currentY -= lineHeight * 1.4; // Paragraph spacing
    }
  }

  // Stamp clean page numbers at footer
  const pages = pdfDoc.getPages();
  const total = pages.length;
  for (let i = 0; i < total; i++) {
    const p = pages[i];
    const footerText = `Page ${i + 1} of ${total}`;
    const footerWidth = font.widthOfTextAtSize(footerText, 9);
    p.drawText(footerText, {
      x: (pageWidth - footerWidth) / 2,
      y: margin / 2,
      size: 9,
      font,
      color: rgb(0.45, 0.45, 0.45),
    });
  }

  const bytes = await pdfDoc.save();
  const blob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);

  return { blob, url, pageCount: total };
}

/**
 * Convert PDF to Microsoft Word (.docx) document
 */
export async function convertPdfToWord(file: File): Promise<{ blob: Blob; url: string; pageCount: number }> {
  const pdfjs = await loadPdfJs();
  if (!pdfjs) throw new Error("PDF processing engine unavailable");

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
  const pdfDoc = await loadingTask.promise;
  const totalPages = pdfDoc.numPages;

  const docParagraphs: Paragraph[] = [];

  for (let i = 1; i <= totalPages; i++) {
    const page = await pdfDoc.getPage(i);
    const textContent = await page.getTextContent();
    const items = textContent.items as Array<{ str: string; transform: number[] }>;

    if (items.length === 0) continue;

    interface LineGroup {
      y: number;
      text: string;
    }
    const lines: LineGroup[] = [];

    for (const item of items) {
      if (!item.str) continue;
      const y = Math.round(item.transform[5]);
      const existingLine = lines.find((l) => Math.abs(l.y - y) <= 4);
      if (existingLine) {
        existingLine.text += (existingLine.text.endsWith(" ") ? "" : " ") + item.str;
      } else {
        lines.push({ y, text: item.str });
      }
    }

    // Sort top to bottom
    lines.sort((a, b) => b.y - a.y);

    if (i > 1) {
      docParagraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `Page ${i}`,
              bold: true,
              color: "888888",
              size: 18,
            }),
          ],
          spacing: { before: 240, after: 120 },
        })
      );
    }

    for (const line of lines) {
      const trimmed = line.text.trim();
      if (!trimmed) continue;

      docParagraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: trimmed,
              size: 22, // 11pt
            }),
          ],
          spacing: { after: 100 },
        })
      );
    }
  }

  if (docParagraphs.length === 0) {
    throw new Error("No readable text found in this PDF. If this is a scanned document or photograph, text cannot be parsed directly.");
  }

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: docParagraphs,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);

  return { blob, url, pageCount: totalPages };
}

export interface CompressionResult {
  blob: Blob;
  url: string;
  originalBytes: number;
  compressedBytes: number;
  savedBytes: number;
  percentSaved: number;
}

/**
 * Compress PDF with selectable mode:
 * 'smart' = Lossless stream compression, dead object removal, and metadata optimization
 * 'extreme' = Downscale & recompress pages via JPEG, ideal for heavy scans and image-heavy presentations
 */
export async function compressPdf(
  file: File,
  mode: "smart" | "extreme" = "smart"
): Promise<CompressionResult> {
  const originalBytes = file.size;

  if (mode === "extreme") {
    const pdfjs = await loadPdfJs();
    if (pdfjs) {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
        const pdfDoc = await loadingTask.promise;
        const totalPages = pdfDoc.numPages;

        const newPdf = await PDFDocument.create();

        for (let i = 1; i <= totalPages; i++) {
          const page = await pdfDoc.getPage(i);
          const viewport = page.getViewport({ scale: 1.1 });
          const canvas = document.createElement("canvas");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            await page.render({ canvasContext: ctx, viewport } as any).promise;
            const jpegDataUrl = canvas.toDataURL("image/jpeg", 0.55);
            const base64 = jpegDataUrl.split(",")[1];
            const binary = atob(base64);
            const bytes = new Uint8Array(binary.length);
            for (let b = 0; b < binary.length; b++) bytes[b] = binary.charCodeAt(b);

            const embeddedImage = await newPdf.embedJpg(bytes);
            const w = viewport.width / 1.1;
            const h = viewport.height / 1.1;
            const newPage = newPdf.addPage([w, h]);
            newPage.drawImage(embeddedImage, {
              x: 0,
              y: 0,
              width: w,
              height: h,
            });
          }
        }

        const savedBytes = await newPdf.save({ useObjectStreams: true });
        const blob = new Blob([savedBytes as unknown as BlobPart], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        const compressedBytes = blob.size;
        const saved = Math.max(0, originalBytes - compressedBytes);
        const percentSaved = originalBytes > 0 ? Math.round((saved / originalBytes) * 100) : 0;

        return {
          blob,
          url,
          originalBytes,
          compressedBytes,
          savedBytes: saved,
          percentSaved,
        };
      } catch (err) {
        console.warn("Extreme compression fallback to smart:", err);
      }
    }
  }

  // Smart Stream Compression
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
  pdfDoc.setTitle("");
  pdfDoc.setAuthor("");
  pdfDoc.setProducer("");
  pdfDoc.setCreator("");

  const compressedArray = await pdfDoc.save({ useObjectStreams: true });
  const rebuilt = new Blob([compressedArray as unknown as BlobPart], { type: "application/pdf" });
  // Already-optimized PDFs can grow when rebuilt. Keep the original then, and report real sizes.
  const blob = rebuilt.size < originalBytes ? rebuilt : new Blob([arrayBuffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const compressedBytes = blob.size;
  const saved = Math.max(0, originalBytes - compressedBytes);
  const percentSaved = originalBytes > 0 ? Math.round((saved / originalBytes) * 100) : 0;

  return {
    blob,
    url,
    originalBytes,
    compressedBytes,
    savedBytes: saved,
    percentSaved,
  };
}
