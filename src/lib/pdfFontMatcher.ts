import { PdfFont, PDF_FONT_LIBRARY, getPdfFontById } from "./pdfFontLibrary";

/**
 * Normalizes raw PDF embedded font descriptor strings extracted by PDF.js.
 * Example inputs: "ABCDEF+Calibri-Bold", "TimesNewRomanPSMT", "ArialMT", "CIDFont+F1"
 */
export function normalizePdfFontName(rawName: string | undefined): string {
  if (!rawName) return "";

  // 1. Remove PDF font subset prefix: 6 uppercase chars followed by a plus (e.g. "ABCDEF+")
  let clean = rawName.replace(/^[A-Za-z]{6}\+/, "");

  // 2. Remove trailing PostScript / Typeface metadata suffixes
  clean = clean
    .replace(/(PSMT|PS|MT|Std|Pro)$/i, "")
    .replace(/-(Bold|Italic|Regular|Light|Medium|Black|SemiBold|Heavy|Roman|Oblique)/gi, "")
    .replace(/(Bold|Italic|Regular|Light|Medium|Black|SemiBold|Heavy|Roman|Oblique)$/gi, "")
    .replace(/[_-]/g, " ")
    .trim();

  return clean.toLowerCase();
}

/**
 * Automatically detects and selects the closest matching font from our 104-font library
 * based on embedded PDF text metadata.
 */
export function detectClosestFont(rawFontName: string | undefined): PdfFont {
  if (!rawFontName) {
    return getPdfFontById("inter");
  }

  const clean = normalizePdfFontName(rawFontName);
  const rawLower = rawFontName.toLowerCase();

  // 1. Exact match against font IDs or names
  for (const font of PDF_FONT_LIBRARY) {
    if (font.id === clean || font.name.toLowerCase() === clean) {
      return font;
    }
  }

  // 2. Exact match against font ID slug
  const cleanSlug = clean.replace(/\s+/g, "-");
  for (const font of PDF_FONT_LIBRARY) {
    if (font.id === cleanSlug) {
      return font;
    }
  }

  // 3. Known signature keyword / system document matches
  if (rawLower.includes("calibri")) return getPdfFontById("calibri");
  if (rawLower.includes("times") || rawLower.includes("roman")) return getPdfFontById("times-new-roman");
  if (rawLower.includes("arial")) return getPdfFontById("arial");
  if (rawLower.includes("helvetica")) return getPdfFontById("helvetica");
  if (rawLower.includes("georgia")) return getPdfFontById("georgia");
  if (rawLower.includes("verdana")) return getPdfFontById("verdana");
  if (rawLower.includes("tahoma")) return getPdfFontById("tahoma");
  if (rawLower.includes("trebuchet")) return getPdfFontById("trebuchet-ms");
  if (rawLower.includes("courier")) return getPdfFontById("courier-new");
  if (rawLower.includes("palatino")) return getPdfFontById("palatino");
  if (rawLower.includes("garamond")) return getPdfFontById("eb-garamond");
  if (rawLower.includes("baskerville")) return getPdfFontById("libre-baskerville");
  if (rawLower.includes("cambria")) return getPdfFontById("merriweather");
  if (rawLower.includes("impact")) return getPdfFontById("impact");
  if (rawLower.includes("comic")) return getPdfFontById("comic-sans-ms");

  // Popular web / Google Fonts
  if (rawLower.includes("inter")) return getPdfFontById("inter");
  if (rawLower.includes("roboto") && rawLower.includes("mono")) return getPdfFontById("roboto-mono");
  if (rawLower.includes("roboto")) return getPdfFontById("roboto");
  if (rawLower.includes("open") && rawLower.includes("sans")) return getPdfFontById("open-sans");
  if (rawLower.includes("montserrat")) return getPdfFontById("montserrat");
  if (rawLower.includes("poppins")) return getPdfFontById("poppins");
  if (rawLower.includes("lato")) return getPdfFontById("lato");
  if (rawLower.includes("playfair")) return getPdfFontById("playfair-display");
  if (rawLower.includes("merriweather")) return getPdfFontById("merriweather");
  if (rawLower.includes("jetbrains")) return getPdfFontById("jetbrains-mono");
  if (rawLower.includes("fira")) return getPdfFontById("fira-code");
  if (rawLower.includes("bebas")) return getPdfFontById("bebas-neue");
  if (rawLower.includes("oswald")) return getPdfFontById("oswald");
  if (rawLower.includes("caveat")) return getPdfFontById("caveat");
  if (rawLower.includes("dancing")) return getPdfFontById("dancing-script");

  // 4. Stylistic fallbacks by category traits
  if (rawLower.includes("mono") || rawLower.includes("typewriter") || rawLower.includes("code")) {
    return getPdfFontById("jetbrains-mono");
  }

  if (rawLower.includes("script") || rawLower.includes("hand") || rawLower.includes("brush") || rawLower.includes("calligraphy")) {
    return getPdfFontById("caveat");
  }

  if (rawLower.includes("serif") || rawLower.includes("minion") || rawLower.includes("caslon")) {
    return getPdfFontById("merriweather");
  }

  if (rawLower.includes("gothic") || rawLower.includes("grotesk") || rawLower.includes("sans")) {
    return getPdfFontById("inter");
  }

  // Default fallback for modern PDF documents
  return getPdfFontById("inter");
}
