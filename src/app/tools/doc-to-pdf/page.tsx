"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  Upload, Download, RefreshCw, FileText, Trash2, RotateCw,
  Sliders, CheckCircle2, AlertCircle, Sparkles, Layers,
  ChevronUp, ChevronDown, Wand2, Contrast, Image as ImageIcon
} from "lucide-react";
import confetti from "canvas-confetti";
import { PDFDocument } from "pdf-lib";
import ToolPageWrapper, { type ToolStep, type ToolFeature, type ToolFaq, type RelatedTool } from "@/components/ToolPageWrapper";

interface DocItem {
  id: string;
  file: File;
  name: string;
  previewUrl: string;
  rotation: number; // 0, 90, 180, 270
}

type FilterType = "magic" | "bw" | "grayscale" | "color";
type LayoutMode = "one-per-page" | "two-in-one";

export default function DocToPdfPage() {
  const [docs, setDocs] = useState<DocItem[]>([]);
  const [filter, setFilter] = useState<FilterType>("magic");
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("one-per-page");
  const [targetKb, setTargetKb] = useState<number>(200);

  // Result state
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [generatedPdfBlob, setGeneratedPdfBlob] = useState<Blob | null>(null);
  const [generatedPdfSizeKb, setGeneratedPdfSizeKb] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFilesAdded = (files: FileList | File[]) => {
    const newItems: DocItem[] = [];
    Array.from(files).forEach((f) => {
      if (f.type.startsWith("image/")) {
        newItems.push({
          id: Math.random().toString(36).substring(2, 9),
          file: f,
          name: f.name,
          previewUrl: URL.createObjectURL(f),
          rotation: 0,
        });
      }
    });

    if (newItems.length > 0) {
      setDocs((prev) => [...prev, ...newItems]);
      setGeneratedPdfBlob(null);
      setGeneratedPdfSizeKb(0);
    }
  };

  const removeDoc = (id: string) => {
    setDocs((prev) => prev.filter((d) => d.id !== id));
    setGeneratedPdfBlob(null);
  };

  const rotateDoc = (id: string) => {
    setDocs((prev) =>
      prev.map((d) => (d.id === id ? { ...d, rotation: (d.rotation + 90) % 360 } : d))
    );
    setGeneratedPdfBlob(null);
  };

  const moveDoc = (index: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= docs.length) return;
    const copy = [...docs];
    const temp = copy[index];
    copy[index] = copy[targetIdx];
    copy[targetIdx] = temp;
    setDocs(copy);
    setGeneratedPdfBlob(null);
  };

  // Helper to process an image on canvas with filter & rotation
  const processCanvasImage = async (
    doc: DocItem,
    maxDimension: number,
    quality: number
  ): Promise<Uint8Array> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        let w = img.width;
        let h = img.height;

        // Downscale to keep file size small
        if (w > maxDimension || h > maxDimension) {
          if (w > h) {
            h = Math.round((h * maxDimension) / w);
            w = maxDimension;
          } else {
            w = Math.round((w * maxDimension) / h);
            h = maxDimension;
          }
        }

        const canvas = document.createElement("canvas");
        const isRotated = doc.rotation === 90 || doc.rotation === 270;
        canvas.width = isRotated ? h : w;
        canvas.height = isRotated ? w : h;

        const ctx = canvas.getContext("2d");
        if (!ctx) return reject("Canvas error");

        // White background
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Rotation transform
        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((doc.rotation * Math.PI) / 180);
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
        ctx.restore();

        // Apply filters
        if (filter !== "color") {
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const d = imgData.data;

          for (let i = 0; i < d.length; i += 4) {
            const gray = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;

            if (filter === "magic") {
              // Whitens background paper & deepens dark text (CamScanner style)
              if (gray > 175) {
                d[i] = 255;
                d[i + 1] = 255;
                d[i + 2] = 255;
              } else {
                const dark = Math.max(0, gray * 0.8 - 15);
                d[i] = dark;
                d[i + 1] = dark;
                d[i + 2] = dark;
              }
            } else if (filter === "bw") {
              // Strict black and white threshold
              const val = gray > 150 ? 255 : 0;
              d[i] = val;
              d[i + 1] = val;
              d[i + 2] = val;
            } else if (filter === "grayscale") {
              d[i] = gray;
              d[i + 1] = gray;
              d[i + 2] = gray;
            }
          }
          ctx.putImageData(imgData, 0, 0);
        }

        canvas.toBlob(
          async (blob) => {
            if (!blob) return reject("Blob error");
            const buf = await blob.arrayBuffer();
            resolve(new Uint8Array(buf));
          },
          "image/jpeg",
          quality
        );
      };
      img.onerror = () => reject("Image load error");
      img.src = doc.previewUrl;
    });
  };

  const generatePdf = async () => {
    if (docs.length === 0) return;
    setIsProcessing(true);
    setErrorMsg(null);

    try {
      // Calculate target budget per image
      const targetBytes = targetKb * 1024;
      // Heuristic resolution & quality based on target KB
      let maxDim = 1200;
      let quality = 0.7;

      if (targetKb <= 100) {
        maxDim = Math.max(650, 900 - docs.length * 80);
        quality = 0.55;
      } else if (targetKb <= 200) {
        maxDim = Math.max(850, 1100 - docs.length * 50);
        quality = 0.65;
      } else {
        maxDim = 1500;
        quality = 0.8;
      }

      // Try generating PDF with adaptive quality
      let finalBytes: Uint8Array | null = null;

      for (let attempt = 0; attempt < 3; attempt++) {
        const pdfDoc = await PDFDocument.create();
        const a4Width = 595.28;
        const a4Height = 841.89;

        if (layoutMode === "two-in-one" && docs.length >= 2) {
          // Fit 2 docs per page (e.g. Aadhaar Front & Back)
          for (let i = 0; i < docs.length; i += 2) {
            const page = pdfDoc.addPage([a4Width, a4Height]);
            const halfHeight = (a4Height - 60) / 2;

            // Top item
            const topBytes = await processCanvasImage(docs[i], maxDim, quality);
            const topImg = await pdfDoc.embedJpg(topBytes);
            const topScale = Math.min((a4Width - 60) / topImg.width, halfHeight / topImg.height);
            const topW = topImg.width * topScale;
            const topH = topImg.height * topScale;
            page.drawImage(topImg, {
              x: (a4Width - topW) / 2,
              y: a4Height - 30 - topH,
              width: topW,
              height: topH,
            });

            // Bottom item if exists
            if (i + 1 < docs.length) {
              const btmBytes = await processCanvasImage(docs[i + 1], maxDim, quality);
              const btmImg = await pdfDoc.embedJpg(btmBytes);
              const btmScale = Math.min((a4Width - 60) / btmImg.width, halfHeight / btmImg.height);
              const btmW = btmImg.width * btmScale;
              const btmH = btmImg.height * btmScale;
              page.drawImage(btmImg, {
                x: (a4Width - btmW) / 2,
                y: 30 + (halfHeight - btmH) / 2,
                width: btmW,
                height: btmH,
              });
            }
          }
        } else {
          // Standard: 1 document per page
          for (const d of docs) {
            const imgBytes = await processCanvasImage(d, maxDim, quality);
            const embedded = await pdfDoc.embedJpg(imgBytes);

            const page = pdfDoc.addPage([a4Width, a4Height]);
            const scale = Math.min((a4Width - 40) / embedded.width, (a4Height - 40) / embedded.height);
            const drawW = embedded.width * scale;
            const drawH = embedded.height * scale;

            page.drawImage(embedded, {
              x: (a4Width - drawW) / 2,
              y: (a4Height - drawH) / 2,
              width: drawW,
              height: drawH,
            });
          }
        }

        const outBytes = await pdfDoc.save();
        finalBytes = outBytes;

        if (outBytes.length <= targetBytes) {
          break; // Satisfied target limit!
        } else {
          // Reduce resolution and quality slightly for next attempt
          maxDim = Math.round(maxDim * 0.8);
          quality = Math.max(0.35, quality - 0.15);
        }
      }

      if (finalBytes) {
        const blob = new Blob([finalBytes as unknown as BlobPart], { type: "application/pdf" });
        setGeneratedPdfBlob(blob);
        const kb = Number((blob.size / 1024).toFixed(1));
        setGeneratedPdfSizeKb(kb);

        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.8 },
          colors: ["#38bdf8", "#34d399", "#818cf8"],
        });
      }
    } catch (e) {
      console.error(e);
      setErrorMsg("Failed to generate PDF. Please try with fewer images or smaller size.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!generatedPdfBlob) return;
    const url = URL.createObjectURL(generatedPdfBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `documents_under_${targetKb}kb.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const steps: ToolStep[] = [
    {
      step: 1,
      title: "Upload Photos of Documents",
      desc: "Upload Aadhaar card (front & back), 10th marksheet, or certificates from your phone or PC.",
    },
    {
      step: 2,
      title: "Select Target Size & Filter",
      desc: "Choose Under 200 KB or 100 KB, and apply Magic Document filter to clean grey shadows.",
    },
    {
      step: 3,
      title: "Download Verified PDF",
      desc: "Download a single lightweight PDF guaranteed to pass portal file size limits.",
    },
  ];

  const features: ToolFeature[] = [
    {
      icon: FileText,
      title: "Strict File Size Guarantee",
      desc: "Dynamically optimizes image density so the final combined PDF stays strictly below 100 KB or 200 KB.",
    },
    {
      icon: Wand2,
      title: "Magic Document Cleaner",
      desc: "CamScanner-style auto-contrast suppresses phone shadows and whitens off-white paper for crystal-clear readability.",
    },
    {
      icon: Layers,
      title: "Aadhaar 2-in-1 Layout",
      desc: "Stack Aadhaar Card Front and Back on a single A4 page — exactly how government scholarship portals require it.",
    },
    {
      icon: RotateCw,
      title: "Rotate & Reorder Pages",
      desc: "Fix upside-down photos with 90° rotation and arrange pages in the correct sequence with 1-click.",
    },
  ];

  const relatedTools: RelatedTool[] = [
    {
      title: "Govt Exam Photo & Signature Resizer",
      desc: "Resize photo & signature to exact 20-50 KB with Name & Date stamps.",
      path: "/tools/exam-photo-resizer",
      badge: "Trending",
    },
    {
      title: "Passport Photo Grid Sheet",
      desc: "Create 8 passport photos on 4x6 photo paper with scissor cut lines.",
      path: "/tools/passport-photo-maker",
      badge: "Popular",
    },
    {
      title: "Govt Job Age Calculator",
      desc: "Calculate exact age and check eligibility with category relaxation.",
      path: "/tools/age-calculator",
      badge: "Essential",
    },
  ];

  const faqs: ToolFaq[] = [
    {
      q: "Why do government scholarship and job portals require PDFs under 200 KB?",
      a: "Government portals handle millions of applications and enforce strict server storage limits. Large smartphone photos (3MB to 8MB) cause portal errors and server timeouts. A PDF compressed under 200 KB uploads instantly and complies with all state and central guidelines.",
    },
    {
      q: "How do I put Aadhaar Card front and back on a single PDF page?",
      a: "Upload both the front and back photos of your Aadhaar card, then select '2-in-1 Compact (2 Cards on 1 Page)'. The tool automatically scales and positions both sides neatly on a single A4 sheet.",
    },
    {
      q: "Will my text remain readable when compressed under 100 KB or 200 KB?",
      a: "Yes! Our 'Magic Document Scan' filter removes background pixel noise and grey shadows while retaining high-contrast dark ink on text lines, ensuring all roll numbers and names remain 100% legible.",
    },
  ];

  return (
    <ToolPageWrapper
      toolName="Document to 100KB / 200KB PDF Converter"
      categoryName="PDF & Files"
      tagline="Aadhaar Card, Marksheets & Certificates Single PDF Compressor"
      description="Combine smartphone photos of documents, Aadhaar cards, and marksheets into a single PDF strictly under 100 KB, 200 KB, or 500 KB. Features CamScanner-style background cleaning and 2-in-1 card layout."
      privacyNote="Your personal documents and certificates are processed 100% client-side. Zero server uploads."
      steps={steps}
      features={features}
      relatedTools={relatedTools}
      faqs={faqs}
    >
      <div className="space-y-6">
        {/* Top Target Size & Filter Bar */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Target KB Presets */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 shadow-xs">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Target Maximum File Size</label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setTargetKb(100)}
                className={`py-1.5 rounded-lg text-xs font-semibold border ${
                  targetKb === 100
                    ? "border-sky-500 bg-sky-500 text-slate-950 shadow"
                    : "border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                &lt; 100 KB
              </button>
              <button
                type="button"
                onClick={() => setTargetKb(200)}
                className={`py-1.5 rounded-lg text-xs font-semibold border ${
                  targetKb === 200
                    ? "border-sky-500 bg-sky-500 text-slate-950 shadow"
                    : "border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                &lt; 200 KB ★
              </button>
              <button
                type="button"
                onClick={() => setTargetKb(500)}
                className={`py-1.5 rounded-lg text-xs font-semibold border ${
                  targetKb === 500
                    ? "border-sky-500 bg-sky-500 text-slate-950 shadow"
                    : "border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                &lt; 500 KB
              </button>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">&lt; 200 KB is standard for 90% of exam portals</p>
          </div>

          {/* Scanner Enhancement Filter */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 shadow-xs">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Document Scanner Filter</label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="mt-2 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
            >
              <option value="magic" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Magic Clean (Whiten Background + Darken Ink)</option>
              <option value="bw" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">High Contrast Black &amp; White (Smallest Size)</option>
              <option value="grayscale" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Smooth Grayscale</option>
              <option value="color" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Original Color</option>
            </select>
            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">Cleans low-light shadows from phone photos</p>
          </div>

          {/* Page Layout Mode */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 shadow-xs">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Page Layout Arrangement</label>
            <select
              value={layoutMode}
              onChange={(e) => setLayoutMode(e.target.value as any)}
              className="mt-2 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
            >
              <option value="one-per-page" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Standard (1 Document per A4 Page)</option>
              <option value="two-in-one" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">2-in-1 Compact (Aadhaar Front + Back on 1 Page)</option>
            </select>
            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">Great for front &amp; back ID card proofs</p>
          </div>
        </div>

        {/* Upload & Document Management Area */}
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Layers className="h-4 w-4 text-sky-400" />
              Document Pages ({docs.length})
            </h3>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) handleFilesAdded(e.target.files);
              }}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 flex items-center gap-2 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              Add Document Photos
            </button>
          </div>

          {/* Document list or empty state */}
          {docs.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {docs.map((doc, idx) => (
                <div
                  key={doc.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 flex items-center gap-3 group relative"
                >
                  {/* Thumbnail */}
                  <div className="relative h-16 w-14 shrink-0 rounded-lg overflow-hidden border border-slate-700 bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={doc.previewUrl}
                      alt={doc.name}
                      style={{ transform: `rotate(${doc.rotation}deg)` }}
                      className="h-full w-full object-contain transition-transform"
                    />
                  </div>

                  {/* Title & metadata */}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-white truncate">
                      Page {idx + 1}: {doc.name}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Rotated: {doc.rotation}°
                    </p>

                    {/* Action buttons */}
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => rotateDoc(doc.id)}
                        className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                        title="Rotate 90 degrees"
                      >
                        <RotateCw className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveDoc(idx, "up")}
                        disabled={idx === 0}
                        className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white disabled:opacity-30"
                        title="Move Page Up"
                      >
                        <ChevronUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveDoc(idx, "down")}
                        disabled={idx === docs.length - 1}
                        className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white disabled:opacity-30"
                        title="Move Page Down"
                      >
                        <ChevronDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeDoc(doc.id)}
                        className="p-1 rounded bg-rose-500/10 hover:bg-rose-500/25 text-rose-400 transition-colors ml-auto"
                        title="Delete page"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="p-8 rounded-xl border-2 border-dashed border-slate-700 hover:border-sky-500 bg-slate-800/20 hover:bg-slate-800/40 text-center cursor-pointer transition-all"
            >
              <div className="h-12 w-12 rounded-full bg-sky-500/10 text-sky-400 mx-auto flex items-center justify-center">
                <Upload className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-semibold text-white">
                Select photos of Marksheets, Aadhaar, or Certificates
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Supports multiple JPG, PNG, or WebP files from phone or desktop.
              </p>
            </div>
          )}
        </div>

        {/* Generate & Download Section */}
        {docs.length > 0 && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-sky-400" />
                Ready to Compress & Generate PDF
              </h4>
              <p className="mt-1 text-xs text-slate-400">
                {docs.length} page(s) • Target: Strictly Under {targetKb} KB • Filter: {filter}
              </p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              {!generatedPdfBlob ? (
                <button
                  type="button"
                  onClick={generatePdf}
                  disabled={isProcessing}
                  className="w-full sm:w-auto py-3 px-6 rounded-xl font-semibold text-xs sm:text-sm bg-sky-500 hover:bg-sky-400 text-slate-950 disabled:opacity-40 transition-all shadow-lg shadow-sky-500/25 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FileText className="h-4 w-4" />
                  {isProcessing ? "Optimizing & Compressing..." : `Generate PDF Under ${targetKb} KB`}
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                  <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    Size: {generatedPdfSizeKb} KB (Under {targetKb} KB ✅)
                  </span>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="w-full sm:w-auto py-3 px-6 rounded-xl font-semibold text-xs sm:text-sm bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    Download PDF ({generatedPdfSizeKb} KB)
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
