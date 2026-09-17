import { PdfFont, getPdfFontById } from "./pdfFontLibrary";

/**
 * In-memory registry of fonts successfully loaded in the current browser session
 */
const loadedFontIds = new Set<string>();

/**
 * In-flight font loading promises to prevent redundant duplicate requests
 */
const pendingFontLoads = new Map<string, Promise<boolean>>();

/**
 * Check if a font is already loaded and ready in the browser
 */
export function isFontLoaded(fontId: string): boolean {
  const font = getPdfFontById(fontId);
  if (font.isSystem) return true;
  if (loadedFontIds.has(fontId)) return true;

  if (typeof document !== "undefined" && document.fonts) {
    try {
      if (document.fonts.check(`16px ${font.css}`)) {
        loadedFontIds.add(fontId);
        return true;
      }
    } catch {
      // ignore check error
    }
  }

  // Check sessionStorage
  if (typeof window !== "undefined" && window.sessionStorage) {
    try {
      if (sessionStorage.getItem(`toolout_font_${fontId}`) === "loaded") {
        loadedFontIds.add(fontId);
        return true;
      }
    } catch {
      // ignore storage error
    }
  }

  return false;
}

/**
 * Lazy-load a font family on-demand.
 * 1. Resolves immediately if system font or already loaded.
 * 2. Attempts to load from local bundled `/fonts/${font.id}.woff2` via FontFace API.
 * 3. Falls back to Google Fonts stylesheet injection if local file is unavailable.
 * 4. Caches result in memory and sessionStorage for instant future switching.
 */
export async function loadPdfFont(font: PdfFont): Promise<boolean> {
  if (font.isSystem) return true;
  if (isFontLoaded(font.id)) return true;

  // Return existing in-flight promise if already loading
  if (pendingFontLoads.has(font.id)) {
    return pendingFontLoads.get(font.id)!;
  }

  const loadPromise = (async () => {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return false;
    }

    // 1. Try local self-hosted woff2 first (100% offline & client-side)
    try {
      const localUrl = `/fonts/${font.id}.woff2`;
      const fontFace = new FontFace(font.name, `url(${localUrl})`, {
        weight: "400 700",
        style: "normal",
        display: "swap",
      });
      const loadedFace = await fontFace.load();
      document.fonts.add(loadedFace);
      loadedFontIds.add(font.id);
      saveToSession(font.id);
      return true;
    } catch {
      // Local file not yet cached or not available, fallback to Google Fonts API
    }

    // 2. Google Fonts API fallback
    if (font.googleFamily) {
      try {
        const linkId = `google-font-${font.id}`;
        if (!document.getElementById(linkId)) {
          const link = document.createElement("link");
          link.id = linkId;
          link.rel = "stylesheet";
          link.href = `https://fonts.googleapis.com/css2?family=${font.googleFamily}&display=swap`;
          document.head.appendChild(link);
        }

        // Wait for document.fonts to recognize the newly loaded font
        if (document.fonts) {
          await document.fonts.load(`16px ${font.css}`);
        }
        loadedFontIds.add(font.id);
        saveToSession(font.id);
        return true;
      } catch (err) {
        console.warn(`Could not load Google Font ${font.name}:`, err);
      }
    }

    return false;
  })();

  pendingFontLoads.set(font.id, loadPromise);

  try {
    const result = await loadPromise;
    return result;
  } finally {
    pendingFontLoads.delete(font.id);
  }
}

/**
 * Helper to load a font by its unique identifier
 */
export async function loadPdfFontById(fontId: string): Promise<boolean> {
  const font = getPdfFontById(fontId);
  return loadPdfFont(font);
}

function saveToSession(fontId: string) {
  if (typeof window !== "undefined" && window.sessionStorage) {
    try {
      sessionStorage.setItem(`toolout_font_${fontId}`, "loaded");
    } catch {
      // ignore quota errors
    }
  }
}
