import { PDFDocument } from "pdf-lib";

export interface TextAnnotation {
  id: string;
  page: number;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
}

export interface RedactionBox {
  id: string;
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
}

/**
 * Dynamically load PDF.js in the browser
 */
export async function loadPdfJs() {
  if (typeof window === "undefined") return null;

  const pdfjs = await import("pdfjs-dist");
  // Always use local static worker that matches the installed build version
  pdfjs.GlobalWorkerOptions.workerSrc = `${window.location.origin}/pdf.worker.min.mjs`;
  return pdfjs;
}

export interface ExtractedPdfText {
  id: string;
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontFamily: string;
  normX: number;
  normY: number;
  normW: number;
  normH: number;
}

/**
 * Render a single PDF page to an HTML5 Canvas and extract existing text items
 */
export async function renderPdfPageToCanvas(
  file: File,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  scale = 1.4
): Promise<{ width: number; height: number; totalPages: number; textItems: ExtractedPdfText[] }> {
  const pdfjs = await loadPdfJs();
  if (!pdfjs) throw new Error("PDF.js engine is not available in current environment");

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
  const pdfDoc = await loadingTask.promise;
  const totalPages = pdfDoc.numPages;

  const validPageNum = Math.max(1, Math.min(pageNumber, totalPages));
  const page = await pdfDoc.getPage(validPageNum);

  const viewport = page.getViewport({ scale });
  canvas.width = viewport.width;
  canvas.height = viewport.height;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to obtain 2D canvas rendering context");

  context.clearRect(0, 0, canvas.width, canvas.height);

  const renderContext = {
    canvasContext: context,
    viewport: viewport,
  };

  await page.render(renderContext as any).promise;

  // Extract text items for Sejda-style in-place text editing
  const textItems: ExtractedPdfText[] = [];
  try {
    const textContent = await page.getTextContent();
    const rawItems: ExtractedPdfText[] = [];

    for (let i = 0; i < textContent.items.length; i++) {
      const item = textContent.items[i] as any;
      if (!item.str || item.str.trim() === "") continue;

      const tx = item.transform[4];
      const ty = item.transform[5];
      const [vx, vy] = viewport.convertToViewportPoint(tx, ty);

      const fontScale = Math.hypot(item.transform[0], item.transform[1]);
      const fontSize = Math.max(10, Math.round(fontScale * viewport.scale));
      const width = Math.max(item.width * viewport.scale, fontSize * 0.4);
      const height = Math.max((item.height || fontScale) * viewport.scale, fontSize * 1.2);
      const top = Math.max(0, vy - fontSize * 0.85);

      const isSerif = item.fontName?.toLowerCase().includes("serif") || item.fontName?.toLowerCase().includes("times") || item.fontName?.toLowerCase().includes("roman");
      const isMono = item.fontName?.toLowerCase().includes("mono") || item.fontName?.toLowerCase().includes("courier");

      rawItems.push({
        id: `txt-${pageNumber}-${i}`,
        str: item.str,
        x: Math.round(vx),
        y: Math.round(top),
        width: Math.round(width),
        height: Math.round(height),
        fontSize,
        fontFamily: isMono ? "mono" : isSerif ? "serif" : "sans",
        normX: vx / viewport.width,
        normY: top / viewport.height,
        normW: width / viewport.width,
        normH: height / viewport.height,
      });
    }

    // Merge adjacent text items on the same baseline into coherent phrases / lines
    for (const item of rawItems) {
      if (textItems.length === 0) {
        textItems.push({ ...item });
        continue;
      }
      const prev = textItems[textItems.length - 1];
      const isSameLine = Math.abs(prev.y - item.y) <= Math.max(5, prev.fontSize * 0.35);
      const gap = item.x - (prev.x + prev.width);
      const isAdjacent = gap >= -12 && gap <= Math.max(16, prev.fontSize * 1.2);

      if (isSameLine && isAdjacent) {
        const needSpace = gap > 2 && !prev.str.endsWith(" ") && !item.str.startsWith(" ");
        prev.str = prev.str + (needSpace ? " " : "") + item.str;
        prev.width = Math.round((item.x + item.width) - prev.x);
        prev.height = Math.round(Math.max(prev.height, item.height));
        prev.fontSize = Math.round(Math.max(prev.fontSize, item.fontSize));
        prev.normW = prev.width / viewport.width;
        prev.normH = prev.height / viewport.height;
      } else {
        textItems.push({ ...item });
      }
    }
  } catch (textErr) {
    console.warn("Could not extract text items from PDF page:", textErr);
  }

  return {
    width: viewport.width,
    height: viewport.height,
    totalPages,
    textItems,
  };
}

/**
 * Save all overlay drawings, annotations, and redactions into the original PDF
 */
export async function saveEditedPdf(
  originalFile: File,
  pageOverlays: Map<number, string>, // pageNumber (1-indexed) -> dataUrl PNG
  textAnnotations: TextAnnotation[],
  redactions: RedactionBox[]
): Promise<{ blob: Blob; url: string }> {
  const arrayBuffer = await originalFile.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();

  for (let pageNum = 1; pageNum <= pages.length; pageNum++) {
    const page = pages[pageNum - 1];
    const { width, height } = page.getSize();

    // 1. Check if an overlay canvas exists for this page
    const overlayDataUrl = pageOverlays.get(pageNum);
    if (overlayDataUrl) {
      try {
        const pngBytes = dataUrlToUint8Array(overlayDataUrl);
        const embeddedPng = await pdfDoc.embedPng(pngBytes);
        page.drawImage(embeddedPng, {
          x: 0,
          y: 0,
          width,
          height,
        });
      } catch (err) {
        console.warn(`Failed to embed overlay for page ${pageNum}:`, err);
      }
    }
  }

  const savedBytes = await pdfDoc.save();
  const blob = new Blob([savedBytes as unknown as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);

  return { blob, url };
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(",")[1];
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}
