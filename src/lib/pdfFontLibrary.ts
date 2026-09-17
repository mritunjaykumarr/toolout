export type FontCategory = "sans" | "serif" | "mono" | "display" | "script" | "system";

export interface PdfFont {
  id: string;
  name: string;
  category: FontCategory;
  css: string;
  isSystem?: boolean;
  googleFamily?: string;
}

export interface FontCategoryMeta {
  id: FontCategory | "all";
  label: string;
  description: string;
}

export const FONT_CATEGORIES: FontCategoryMeta[] = [
  { id: "all", label: "All Fonts", description: "Complete library across all typestyles" },
  { id: "sans", label: "Sans-Serif", description: "Clean, modern, highly readable" },
  { id: "serif", label: "Serif", description: "Traditional, editorial, authoritative" },
  { id: "mono", label: "Monospace", description: "Code, tabular, technical" },
  { id: "display", label: "Display", description: "Bold headers and stylized titles" },
  { id: "script", label: "Script & Hand", description: "Calligraphy, signatures, casual" },
  { id: "system", label: "System Defaults", description: "Exact matches for standard documents" },
];

export const PDF_FONT_LIBRARY: PdfFont[] = [
  // =========================================================================
  // 1. SANS-SERIF (25 FONTS)
  // =========================================================================
  { id: "inter", name: "Inter", category: "sans", css: "'Inter', system-ui, sans-serif", googleFamily: "Inter:wght@400;600;700" },
  { id: "roboto", name: "Roboto", category: "sans", css: "'Roboto', sans-serif", googleFamily: "Roboto:wght@400;500;700" },
  { id: "open-sans", name: "Open Sans", category: "sans", css: "'Open Sans', sans-serif", googleFamily: "Open+Sans:wght@400;600;700" },
  { id: "lato", name: "Lato", category: "sans", css: "'Lato', sans-serif", googleFamily: "Lato:wght@400;700" },
  { id: "montserrat", name: "Montserrat", category: "sans", css: "'Montserrat', sans-serif", googleFamily: "Montserrat:wght@400;600;700" },
  { id: "poppins", name: "Poppins", category: "sans", css: "'Poppins', sans-serif", googleFamily: "Poppins:wght@400;600;700" },
  { id: "nunito", name: "Nunito", category: "sans", css: "'Nunito', sans-serif", googleFamily: "Nunito:wght@400;600;700" },
  { id: "work-sans", name: "Work Sans", category: "sans", css: "'Work Sans', sans-serif", googleFamily: "Work+Sans:wght@400;600;700" },
  { id: "rubik", name: "Rubik", category: "sans", css: "'Rubik', sans-serif", googleFamily: "Rubik:wght@400;600;700" },
  { id: "dm-sans", name: "DM Sans", category: "sans", css: "'DM Sans', sans-serif", googleFamily: "DM+Sans:wght@400;500;700" },
  { id: "plus-jakarta-sans", name: "Plus Jakarta Sans", category: "sans", css: "'Plus Jakarta Sans', sans-serif", googleFamily: "Plus+Jakarta+Sans:wght@400;600;700" },
  { id: "raleway", name: "Raleway", category: "sans", css: "'Raleway', sans-serif", googleFamily: "Raleway:wght@400;600;700" },
  { id: "ubuntu", name: "Ubuntu", category: "sans", css: "'Ubuntu', sans-serif", googleFamily: "Ubuntu:wght@400;500;700" },
  { id: "outfit", name: "Outfit", category: "sans", css: "'Outfit', sans-serif", googleFamily: "Outfit:wght@400;600;700" },
  { id: "quicksand", name: "Quicksand", category: "sans", css: "'Quicksand', sans-serif", googleFamily: "Quicksand:wght@400;600;700" },
  { id: "manrope", name: "Manrope", category: "sans", css: "'Manrope', sans-serif", googleFamily: "Manrope:wght@400;600;700" },
  { id: "barlow", name: "Barlow", category: "sans", css: "'Barlow', sans-serif", googleFamily: "Barlow:wght@400;600;700" },
  { id: "kanit", name: "Kanit", category: "sans", css: "'Kanit', sans-serif", googleFamily: "Kanit:wght@400;600;700" },
  { id: "cabin", name: "Cabin", category: "sans", css: "'Cabin', sans-serif", googleFamily: "Cabin:wght@400;600;700" },
  { id: "heebo", name: "Heebo", category: "sans", css: "'Heebo', sans-serif", googleFamily: "Heebo:wght@400;600;700" },
  { id: "prompt", name: "Prompt", category: "sans", css: "'Prompt', sans-serif", googleFamily: "Prompt:wght@400;600;700" },
  { id: "mulish", name: "Mulish", category: "sans", css: "'Mulish', sans-serif", googleFamily: "Mulish:wght@400;600;700" },
  { id: "jost", name: "Jost", category: "sans", css: "'Jost', sans-serif", googleFamily: "Jost:wght@400;600;700" },
  { id: "karla", name: "Karla", category: "sans", css: "'Karla', sans-serif", googleFamily: "Karla:wght@400;600;700" },
  { id: "pt-sans", name: "PT Sans", category: "sans", css: "'PT Sans', sans-serif", googleFamily: "PT+Sans:wght@400;700" },

  // =========================================================================
  // 2. SERIF (22 FONTS)
  // =========================================================================
  { id: "playfair-display", name: "Playfair Display", category: "serif", css: "'Playfair Display', Georgia, serif", googleFamily: "Playfair+Display:wght@400;600;700" },
  { id: "merriweather", name: "Merriweather", category: "serif", css: "'Merriweather', Georgia, serif", googleFamily: "Merriweather:wght@400;700" },
  { id: "lora", name: "Lora", category: "serif", css: "'Lora', serif", googleFamily: "Lora:wght@400;600;700" },
  { id: "pt-serif", name: "PT Serif", category: "serif", css: "'PT Serif', serif", googleFamily: "PT+Serif:wght@400;700" },
  { id: "source-serif-4", name: "Source Serif 4", category: "serif", css: "'Source Serif 4', serif", googleFamily: "Source+Serif+4:wght@400;600;700" },
  { id: "crimson-text", name: "Crimson Text", category: "serif", css: "'Crimson Text', serif", googleFamily: "Crimson+Text:wght@400;600;700" },
  { id: "libre-baskerville", name: "Libre Baskerville", category: "serif", css: "'Libre Baskerville', serif", googleFamily: "Libre+Baskerville:wght@400;700" },
  { id: "eb-garamond", name: "EB Garamond", category: "serif", css: "'EB Garamond', serif", googleFamily: "EB+Garamond:wght@400;600;700" },
  { id: "cormorant-garamond", name: "Cormorant Garamond", category: "serif", css: "'Cormorant Garamond', serif", googleFamily: "Cormorant+Garamond:wght@400;600;700" },
  { id: "cinzel", name: "Cinzel", category: "serif", css: "'Cinzel', serif", googleFamily: "Cinzel:wght@400;600;700" },
  { id: "bitter", name: "Bitter", category: "serif", css: "'Bitter', serif", googleFamily: "Bitter:wght@400;600;700" },
  { id: "arvo", name: "Arvo", category: "serif", css: "'Arvo', serif", googleFamily: "Arvo:wght@400;700" },
  { id: "bodoni-moda", name: "Bodoni Moda", category: "serif", css: "'Bodoni Moda', serif", googleFamily: "Bodoni+Moda:wght@400;600;700" },
  { id: "cardo", name: "Cardo", category: "serif", css: "'Cardo', serif", googleFamily: "Cardo:wght@400;700" },
  { id: "frank-ruhl-libre", name: "Frank Ruhl Libre", category: "serif", css: "'Frank Ruhl Libre', serif", googleFamily: "Frank+Ruhl+Libre:wght@400;700" },
  { id: "domine", name: "Domine", category: "serif", css: "'Domine', serif", googleFamily: "Domine:wght@400;700" },
  { id: "vollkorn", name: "Vollkorn", category: "serif", css: "'Vollkorn', serif", googleFamily: "Vollkorn:wght@400;600;700" },
  { id: "castoro", name: "Castoro", category: "serif", css: "'Castoro', serif", googleFamily: "Castoro" },
  { id: "spectral", name: "Spectral", category: "serif", css: "'Spectral', serif", googleFamily: "Spectral:wght@400;600;700" },
  { id: "noto-serif", name: "Noto Serif", category: "serif", css: "'Noto Serif', serif", googleFamily: "Noto+Serif:wght@400;700" },
  { id: "bree-serif", name: "Bree Serif", category: "serif", css: "'Bree Serif', serif", googleFamily: "Bree+Serif" },
  { id: "alice", name: "Alice", category: "serif", css: "'Alice', serif", googleFamily: "Alice" },

  // =========================================================================
  // 3. MONOSPACE (12 FONTS)
  // =========================================================================
  { id: "jetbrains-mono", name: "JetBrains Mono", category: "mono", css: "'JetBrains Mono', monospace", googleFamily: "JetBrains+Mono:wght@400;600;700" },
  { id: "roboto-mono", name: "Roboto Mono", category: "mono", css: "'Roboto Mono', monospace", googleFamily: "Roboto+Mono:wght@400;600;700" },
  { id: "space-mono", name: "Space Mono", category: "mono", css: "'Space Mono', monospace", googleFamily: "Space+Mono:wght@400;700" },
  { id: "fira-code", name: "Fira Code", category: "mono", css: "'Fira Code', monospace", googleFamily: "Fira+Code:wght@400;600;700" },
  { id: "source-code-pro", name: "Source Code Pro", category: "mono", css: "'Source Code Pro', monospace", googleFamily: "Source+Code+Pro:wght@400;600;700" },
  { id: "inconsolata", name: "Inconsolata", category: "mono", css: "'Inconsolata', monospace", googleFamily: "Inconsolata:wght@400;700" },
  { id: "ibm-plex-mono", name: "IBM Plex Mono", category: "mono", css: "'IBM Plex Mono', monospace", googleFamily: "IBM+Plex+Mono:wght@400;600;700" },
  { id: "anonymous-pro", name: "Anonymous Pro", category: "mono", css: "'Anonymous Pro', monospace", googleFamily: "Anonymous+Pro:wght@400;700" },
  { id: "ubuntu-mono", name: "Ubuntu Mono", category: "mono", css: "'Ubuntu Mono', monospace", googleFamily: "Ubuntu+Mono:wght@400;700" },
  { id: "share-tech-mono", name: "Share Tech Mono", category: "mono", css: "'Share Tech Mono', monospace", googleFamily: "Share+Tech+Mono" },
  { id: "vt323", name: "VT323", category: "mono", css: "'VT323', monospace", googleFamily: "VT323" },
  { id: "cousine", name: "Cousine", category: "mono", css: "'Cousine', monospace", googleFamily: "Cousine:wght@400;700" },

  // =========================================================================
  // 4. DISPLAY / DECORATIVE (18 FONTS)
  // =========================================================================
  { id: "bebas-neue", name: "Bebas Neue", category: "display", css: "'Bebas Neue', sans-serif", googleFamily: "Bebas+Neue" },
  { id: "oswald", name: "Oswald", category: "display", css: "'Oswald', sans-serif", googleFamily: "Oswald:wght@400;600;700" },
  { id: "anton", name: "Anton", category: "display", css: "'Anton', sans-serif", googleFamily: "Anton" },
  { id: "abril-fatface", name: "Abril Fatface", category: "display", css: "'Abril Fatface', serif", googleFamily: "Abril+Fatface" },
  { id: "righteous", name: "Righteous", category: "display", css: "'Righteous', cursive", googleFamily: "Righteous" },
  { id: "alfa-slab-one", name: "Alfa Slab One", category: "display", css: "'Alfa Slab One', serif", googleFamily: "Alfa+Slab+One" },
  { id: "lobster", name: "Lobster", category: "display", css: "'Lobster', cursive", googleFamily: "Lobster" },
  { id: "fredoka", name: "Fredoka", category: "display", css: "'Fredoka', sans-serif", googleFamily: "Fredoka:wght@400;600;700" },
  { id: "permanent-marker", name: "Permanent Marker", category: "display", css: "'Permanent Marker', cursive", googleFamily: "Permanent+Marker" },
  { id: "bungee", name: "Bungee", category: "display", css: "'Bungee', sans-serif", googleFamily: "Bungee" },
  { id: "shrikhand", name: "Shrikhand", category: "display", css: "'Shrikhand', serif", googleFamily: "Shrikhand" },
  { id: "bangers", name: "Bangers", category: "display", css: "'Bangers', cursive", googleFamily: "Bangers" },
  { id: "press-start-2p", name: "Press Start 2P", category: "display", css: "'Press Start 2P', monospace", googleFamily: "Press+Start+2P" },
  { id: "audiowide", name: "Audiowide", category: "display", css: "'Audiowide', cursive", googleFamily: "Audiowide" },
  { id: "russo-one", name: "Russo One", category: "display", css: "'Russo One', sans-serif", googleFamily: "Russo+One" },
  { id: "black-han-sans", name: "Black Han Sans", category: "display", css: "'Black Han Sans', sans-serif", googleFamily: "Black+Han+Sans" },
  { id: "titan-one", name: "Titan One", category: "display", css: "'Titan One', cursive", googleFamily: "Titan+One" },
  { id: "ultra", name: "Ultra", category: "display", css: "'Ultra', serif", googleFamily: "Ultra" },

  // =========================================================================
  // 5. HANDWRITING / SCRIPT (15 FONTS)
  // =========================================================================
  { id: "caveat", name: "Caveat", category: "script", css: "'Caveat', cursive", googleFamily: "Caveat:wght@400;600;700" },
  { id: "dancing-script", name: "Dancing Script", category: "script", css: "'Dancing Script', cursive", googleFamily: "Dancing+Script:wght@400;600;700" },
  { id: "pacifico", name: "Pacifico", category: "script", css: "'Pacifico', cursive", googleFamily: "Pacifico" },
  { id: "great-vibes", name: "Great Vibes", category: "script", css: "'Great Vibes', cursive", googleFamily: "Great+Vibes" },
  { id: "satisfy", name: "Satisfy", category: "script", css: "'Satisfy', cursive", googleFamily: "Satisfy" },
  { id: "sacramento", name: "Sacramento", category: "script", css: "'Sacramento', cursive", googleFamily: "Sacramento" },
  { id: "alex-brush", name: "Alex Brush", category: "script", css: "'Alex Brush', cursive", googleFamily: "Alex+Brush" },
  { id: "kalam", name: "Kalam", category: "script", css: "'Kalam', cursive", googleFamily: "Kalam:wght@400;700" },
  { id: "shadows-into-light", name: "Shadows Into Light", category: "script", css: "'Shadows Into Light', cursive", googleFamily: "Shadows+Into+Light" },
  { id: "yellowtail", name: "Yellowtail", category: "script", css: "'Yellowtail', cursive", googleFamily: "Yellowtail" },
  { id: "marck-script", name: "Marck Script", category: "script", css: "'Marck Script', cursive", googleFamily: "Marck+Script" },
  { id: "kaushan-script", name: "Kaushan Script", category: "script", css: "'Kaushan Script', cursive", googleFamily: "Kaushan+Script" },
  { id: "parisienne", name: "Parisienne", category: "script", css: "'Parisienne', cursive", googleFamily: "Parisienne" },
  { id: "cookie", name: "Cookie", category: "script", css: "'Cookie', cursive", googleFamily: "Cookie" },
  { id: "bad-script", name: "Bad Script", category: "script", css: "'Bad Script', cursive", googleFamily: "Bad+Script" },

  // =========================================================================
  // 6. SYSTEM DEFAULTS (12 FONTS)
  // =========================================================================
  { id: "arial", name: "Arial", category: "system", css: "Arial, 'Helvetica Neue', Helvetica, sans-serif", isSystem: true },
  { id: "times-new-roman", name: "Times New Roman", category: "system", css: "'Times New Roman', Times, serif", isSystem: true },
  { id: "calibri", name: "Calibri", category: "system", css: "Calibri, Candara, Segoe, 'Segoe UI', Optima, Arial, sans-serif", isSystem: true },
  { id: "helvetica", name: "Helvetica", category: "system", css: "'Helvetica Neue', Helvetica, Arial, sans-serif", isSystem: true },
  { id: "georgia", name: "Georgia", category: "system", css: "Georgia, Cambria, 'Times New Roman', Times, serif", isSystem: true },
  { id: "verdana", name: "Verdana", category: "system", css: "Verdana, Geneva, sans-serif", isSystem: true },
  { id: "tahoma", name: "Tahoma", category: "system", css: "Tahoma, Verdana, Segoe, sans-serif", isSystem: true },
  { id: "trebuchet-ms", name: "Trebuchet MS", category: "system", css: "'Trebuchet MS', 'Lucida Sans Unicode', 'Lucida Grande', sans-serif", isSystem: true },
  { id: "courier-new", name: "Courier New", category: "system", css: "'Courier New', Courier, monospace", isSystem: true },
  { id: "impact", name: "Impact", category: "system", css: "Impact, 'Arial Black', sans-serif", isSystem: true },
  { id: "comic-sans-ms", name: "Comic Sans MS", category: "system", css: "'Comic Sans MS', 'Comic Sans', cursive, sans-serif", isSystem: true },
  { id: "palatino", name: "Palatino", category: "system", css: "'Palatino Linotype', 'Book Antiqua', Palatino, serif", isSystem: true },
];

/**
 * Fast lookup map by font ID
 */
export const PDF_FONT_MAP = new Map<string, PdfFont>(
  PDF_FONT_LIBRARY.map((f) => [f.id, f])
);

/**
 * Find a font by ID with fallback to Inter/Arial
 */
export function getPdfFontById(id: string): PdfFont {
  return PDF_FONT_MAP.get(id) || PDF_FONT_MAP.get("inter") || PDF_FONT_LIBRARY[0];
}

/**
 * Filter fonts by search query and category
 */
export function filterPdfFonts(query: string, category: FontCategory | "all"): PdfFont[] {
  const cleanQuery = query.trim().toLowerCase();
  return PDF_FONT_LIBRARY.filter((f) => {
    const matchesCategory = category === "all" || f.category === category;
    const matchesQuery = !cleanQuery || f.name.toLowerCase().includes(cleanQuery);
    return matchesCategory && matchesQuery;
  });
}
