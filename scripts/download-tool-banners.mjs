import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const bannersDir = path.join(__dirname, "..", "public", "banners");

if (!fs.existsSync(bannersDir)) {
  fs.mkdirSync(bannersDir, { recursive: true });
}

// Curated high-res dark-themed photography matching ToolOut aesthetic
const toolImages = [
  {
    filename: "tool-json-to-ts.jpg",
    url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=640&h=360&q=80",
    name: "JSON to TypeScript (Code syntax & dark editor)"
  },
  {
    filename: "tool-og-preview.jpg",
    url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=640&h=360&q=80",
    name: "Social Preview (Neon 3D social card glassmorphism)"
  },
  {
    filename: "tool-qr-code.jpg",
    url: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=640&h=360&q=80",
    name: "QR Code Studio (Cyber tech matrix & digital scan)"
  },
  {
    filename: "tool-word-counter.jpg",
    url: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=640&h=360&q=80",
    name: "Word Counter (Clean text & editorial typewriter)"
  },
  {
    filename: "tool-invoice.jpg",
    url: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=640&h=360&q=80",
    name: "Invoice Generator (Business analytics & accounting)"
  },
  {
    filename: "tool-case-converter.jpg",
    url: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=640&h=360&q=80",
    name: "Case Converter (Modern typography & glyph letters)"
  },
  {
    filename: "tool-json-formatter.jpg",
    url: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=640&h=360&q=80",
    name: "JSON Formatter (Data structure & glowing matrix code)"
  },
  {
    filename: "tool-password-gen.jpg",
    url: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?auto=format&fit=crop&w=640&h=360&q=80",
    name: "Password Generator (Cybersecurity lock & digital shield)"
  },
  {
    filename: "tool-diff-checker.jpg",
    url: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=640&h=360&q=80",
    name: "Diff Checker (Split-screen developer code compare)"
  },
  {
    filename: "tool-domain-checker.jpg",
    url: "https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=640&h=360&q=80",
    name: "Domain Checker (Global internet connection & DNS nodes)"
  },
  {
    filename: "tool-playground.jpg",
    url: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=640&h=360&q=80",
    name: "Code Playground (Interactive web coding workspace)"
  },
  {
    filename: "tool-dev-utils.jpg",
    url: "https://images.unsplash.com/photo-1629654297299-c8506221ca97?auto=format&fit=crop&w=640&h=360&q=80",
    name: "Developer Utilities (Linux terminal & hashing tools)"
  },
  {
    filename: "tool-irctc.jpg",
    url: "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=640&h=360&q=80",
    name: "Rail Status (High-speed passenger express train)"
  },
  {
    filename: "tool-exam-photo.jpg",
    url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=640&h=360&q=80",
    name: "Exam Photo Resizer (Studio camera lens & photo sizing)"
  },
  {
    filename: "tool-passport-photo.jpg",
    url: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=640&h=360&q=80",
    name: "Passport Photo Grid Sheet (Passport, ID card & travel)"
  },
  {
    filename: "tool-biodata.jpg",
    url: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=640&h=360&q=80",
    name: "Matrimonial & Job Biodata (Artisan stationery & royal paper)"
  },
  {
    filename: "tool-age-calc.jpg",
    url: "https://images.unsplash.com/photo-1508962914676-134849a727f0?auto=format&fit=crop&w=640&h=360&q=80",
    name: "Govt Job Age Calculator (Mechanical calendar clock & time)"
  },
  {
    filename: "tool-doc-to-pdf.jpg",
    url: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=640&h=360&q=80",
    name: "Document to 100/200KB PDF (Clean printed certificates & scanner)"
  }
];

async function downloadAll() {
  console.log(`Starting download of ${toolImages.length} distinct tool banners...`);
  for (const item of toolImages) {
    const destPath = path.join(bannersDir, item.filename);
    try {
      console.log(`Downloading ${item.name} -> ${item.filename}`);
      const res = await fetch(item.url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buffer = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(destPath, buffer);
      console.log(`  ✓ Saved ${item.filename} (${Math.round(buffer.length / 1024)} KB)`);
    } catch (err) {
      console.error(`  ✗ Error downloading ${item.filename}:`, err.message);
    }
  }
  console.log("All tool banners downloaded successfully!");
}

downloadAll();
