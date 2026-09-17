import fs from "fs";
import path from "path";

const fontsDir = path.resolve("public/fonts");
if (!fs.existsSync(fontsDir)) fs.mkdirSync(fontsDir, { recursive: true });

const FONTS_TO_BUNDLE = [
  // Sans-serif
  { id: "inter", name: "Inter" },
  { id: "roboto", name: "Roboto" },
  { id: "open-sans", name: "Open Sans" },
  { id: "lato", name: "Lato" },
  { id: "montserrat", name: "Montserrat" },
  { id: "poppins", name: "Poppins" },
  { id: "nunito", name: "Nunito" },
  { id: "work-sans", name: "Work Sans" },
  { id: "rubik", name: "Rubik" },
  { id: "dm-sans", name: "DM Sans" },
  { id: "outfit", name: "Outfit" },
  { id: "quicksand", name: "Quicksand" },

  // Serif
  { id: "playfair-display", name: "Playfair Display" },
  { id: "merriweather", name: "Merriweather" },
  { id: "lora", name: "Lora" },
  { id: "pt-serif", name: "PT Serif" },
  { id: "crimson-text", name: "Crimson Text" },
  { id: "libre-baskerville", name: "Libre Baskerville" },
  { id: "eb-garamond", name: "EB Garamond" },
  { id: "cinzel", name: "Cinzel" },

  // Mono
  { id: "jetbrains-mono", name: "JetBrains Mono" },
  { id: "roboto-mono", name: "Roboto Mono" },
  { id: "space-mono", name: "Space Mono" },
  { id: "fira-code", name: "Fira Code" },
  { id: "source-code-pro", name: "Source Code Pro" },
  { id: "inconsolata", name: "Inconsolata" },

  // Display
  { id: "bebas-neue", name: "Bebas Neue" },
  { id: "oswald", name: "Oswald" },
  { id: "anton", name: "Anton" },
  { id: "abril-fatface", name: "Abril Fatface" },
  { id: "righteous", name: "Righteous" },
  { id: "lobster", name: "Lobster" },

  // Script
  { id: "caveat", name: "Caveat" },
  { id: "dancing-script", name: "Dancing Script" },
  { id: "pacifico", name: "Pacifico" },
  { id: "great-vibes", name: "Great Vibes" },
  { id: "satisfy", name: "Satisfy" },
  { id: "sacramento", name: "Sacramento" },
  { id: "alex-brush", name: "Alex Brush" },
  { id: "kalam", name: "Kalam" }
];

async function downloadFont(f) {
  const targetPath = path.join(fontsDir, `${f.id}.woff2`);
  if (fs.existsSync(targetPath)) {
    console.log(`[OK] ${f.name} already bundled.`);
    return;
  }

  try {
    const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f.name)}&display=swap`;
    const res = await fetch(cssUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    if (!res.ok) {
      console.warn(`[WARN] Could not fetch CSS for ${f.name}: ${res.status}`);
      return;
    }

    const text = await res.text();
    const latinBlock = text.split("/* latin */")[1] || text;
    const match = latinBlock.match(/src:\s*url\((https:[^)]+\.woff2)\)/);

    if (!match) {
      console.warn(`[WARN] No woff2 URL found in CSS for ${f.name}`);
      return;
    }

    const fontRes = await fetch(match[1]);
    if (!fontRes.ok) {
      console.warn(`[WARN] Could not download woff2 for ${f.name}: ${fontRes.status}`);
      return;
    }

    const buf = Buffer.from(await fontRes.arrayBuffer());
    fs.writeFileSync(targetPath, buf);
    console.log(`[DONE] Bundled ${f.name} (${buf.length} bytes) -> public/fonts/${f.id}.woff2`);
  } catch (err) {
    console.warn(`[ERR] Error bundling ${f.name}:`, err.message);
  }
}

async function run() {
  console.log(`Starting font bundling for ${FONTS_TO_BUNDLE.length} core Google Fonts...`);
  for (const f of FONTS_TO_BUNDLE) {
    await downloadFont(f);
  }
  console.log("Font bundling complete!");
}

run();
