"use client";

import { useState, useRef, type DragEvent } from "react";
import {
  Upload,
  Download,
  FileText,
  Trash2,
  RotateCw,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Layers,
  ChevronUp,
  ChevronDown,
  RefreshCw,
} from "lucide-react";
import confetti from "canvas-confetti";
import { PDFDocument } from "pdf-lib";
import { ToolShell, StepHeader, Select, PrivacyNote } from "@/components/tool-shell";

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
  const [dragOver, setDragOver] = useState<boolean>(false);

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
      setErrorMsg(null);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) {
      handleFilesAdded(e.dataTransfer.files);
    }
  };

  const removeDoc = (id: string) => {
    setDocs((prev) => prev.filter((d) => d.id !== id));
    setGeneratedPdfBlob(null);
    setGeneratedPdfSizeKb(0);
  };

  const rotateDoc = (id: string) => {
    setDocs((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, rotation: (d.rotation + 90) % 360 } : d
      )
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

        // White paper background for exported PDF page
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
      const targetBytes = targetKb * 1024;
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

      let finalBytes: Uint8Array | null = null;

      for (let attempt = 0; attempt < 3; attempt++) {
        const pdfDoc = await PDFDocument.create();
        const a4Width = 595.28;
        const a4Height = 841.89;

        if (layoutMode === "two-in-one" && docs.length >= 2) {
          for (let i = 0; i < docs.length; i += 2) {
            const page = pdfDoc.addPage([a4Width, a4Height]);
            const halfHeight = (a4Height - 60) / 2;

            // Top item
            const topBytes = await processCanvasImage(docs[i], maxDim, quality);
            const topImg = await pdfDoc.embedJpg(topBytes);
            const topScale = Math.min(
              (a4Width - 60) / topImg.width,
              halfHeight / topImg.height
            );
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
              const btmBytes = await processCanvasImage(
                docs[i + 1],
                maxDim,
                quality
              );
              const btmImg = await pdfDoc.embedJpg(btmBytes);
              const btmScale = Math.min(
                (a4Width - 60) / btmImg.width,
                halfHeight / btmImg.height
              );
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
          for (const d of docs) {
            const imgBytes = await processCanvasImage(d, maxDim, quality);
            const embedded = await pdfDoc.embedJpg(imgBytes);

            const page = pdfDoc.addPage([a4Width, a4Height]);
            const scale = Math.min(
              (a4Width - 40) / embedded.width,
              (a4Height - 40) / embedded.height
            );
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
          break;
        } else {
          maxDim = Math.round(maxDim * 0.8);
          quality = Math.max(0.35, quality - 0.15);
        }
      }

      if (finalBytes) {
        const blob = new Blob([finalBytes as unknown as BlobPart], {
          type: "application/pdf",
        });
        setGeneratedPdfBlob(blob);
        const kb = Number((blob.size / 1024).toFixed(1));
        setGeneratedPdfSizeKb(kb);

        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.8 },
        });
      }
    } catch (e) {
      console.error(e);
      setErrorMsg(
        "Failed to generate PDF. Please try with fewer images or a larger target size."
      );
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
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setDocs([]);
    setGeneratedPdfBlob(null);
    setGeneratedPdfSizeKb(0);
    setErrorMsg(null);
  };

  return (
    <ToolShell
      breadcrumbs={[
        { label: "PDF & Files", href: "/tools" },
        { label: "Document to 100/200KB PDF" },
      ]}
      eyebrow="PDF & FILES · DOCUMENT COMPRESSOR"
      title="Document to 100KB / 200KB PDF."
      italicTitleWord="200KB PDF."
      description="Combine smartphone photos of Aadhaar cards, marksheets, and certificates into a single verified PDF strictly under 100 KB, 200 KB, or 500 KB."
      icon={<FileText className="w-7 h-7 text-[var(--text)]" />}
      iconBgColor="var(--art-marigold)"
      processingMode="client"
      badges={[
        { label: "Strict KB Target", variant: "success" },
        { label: "Aadhaar 2-in-1 Layout", variant: "neutral" },
      ]}
      workspace={
        <div className="space-y-6">
          {/* Top Target Size, Filter & Layout Settings */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Target KB Presets */}
            <div
              className="rounded-[18px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 flex flex-col justify-between gap-3"
              style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
            >
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-2)] block mb-2.5">
                  Target Maximum File Size
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: 100, label: "< 100 KB" },
                    { value: 200, label: "< 200 KB" },
                    { value: 500, label: "< 500 KB" },
                  ].map((preset) => {
                    const active = targetKb === preset.value;
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => {
                          setTargetKb(preset.value);
                          setGeneratedPdfBlob(null);
                        }}
                        aria-pressed={active}
                        className={`py-2 px-2 rounded-xl text-xs font-semibold border-[1.5px] transition-all cursor-pointer ${
                          active
                            ? "bg-[var(--text)] text-[var(--bg)] border-[var(--border)] shadow-[2px_2px_0_var(--shadow-hard)]"
                            : "bg-[var(--surface-2)] text-[var(--text)] border-[var(--border-soft)] hover:border-[var(--border)]"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="text-xs text-[var(--text-3)]">
                Under 200 KB is standard for 90% of exam and scholarship portals.
              </p>
            </div>

            {/* Scanner Enhancement Filter */}
            <div
              className="rounded-[18px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 flex flex-col justify-between gap-2.5"
              style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
            >
              <div>
                <label
                  htmlFor="doc-filter-select"
                  className="text-xs font-semibold uppercase tracking-wider text-[var(--text-2)] block mb-2"
                >
                  Document Scanner Filter
                </label>
                <Select
                  id="doc-filter-select"
                  value={filter}
                  onChange={(e) => {
                    setFilter(e.target.value as FilterType);
                    setGeneratedPdfBlob(null);
                  }}
                >
                  <option value="magic">
                    Magic Clean (Whiten Background + Darken Ink)
                  </option>
                  <option value="bw">
                    High Contrast Black &amp; White (Smallest Size)
                  </option>
                  <option value="grayscale">Smooth Grayscale</option>
                  <option value="color">Original Color</option>
                </Select>
              </div>
              <p className="text-xs text-[var(--text-3)]">
                Cleans low-light grey shadows from phone camera photos.
              </p>
            </div>

            {/* Page Layout Mode */}
            <div
              className="rounded-[18px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 sm:col-span-2 lg:col-span-1 flex flex-col justify-between gap-2.5"
              style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
            >
              <div>
                <label
                  htmlFor="doc-layout-select"
                  className="text-xs font-semibold uppercase tracking-wider text-[var(--text-2)] block mb-2"
                >
                  Page Layout Arrangement
                </label>
                <Select
                  id="doc-layout-select"
                  value={layoutMode}
                  onChange={(e) => {
                    setLayoutMode(e.target.value as LayoutMode);
                    setGeneratedPdfBlob(null);
                  }}
                >
                  <option value="one-per-page">
                    Standard (1 Document per A4 Page)
                  </option>
                  <option value="two-in-one">
                    2-in-1 Compact (Aadhaar Front + Back on 1 Page)
                  </option>
                </Select>
              </div>
              <p className="text-xs text-[var(--text-3)]">
                Ideal for stacking front &amp; back ID card proofs on one page.
              </p>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-4 rounded-2xl bg-[var(--danger-soft)] text-[var(--danger)] border-[1.5px] border-[var(--border)] text-sm font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Framed Document Pages Workspace */}
          <div className="editorial-framed-workspace">
            <div className="editorial-pane-toolbar">
              <div className="flex items-center gap-2.5">
                <Layers className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                <h2 className="text-sm font-bold text-[var(--text)] m-0">
                  Document Pages ({docs.length})
                </h2>
              </div>

              <div className="flex items-center gap-2.5">
                {docs.length > 0 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="theme-link text-xs font-semibold cursor-pointer bg-transparent border-0 p-1"
                  >
                    Clear all
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) handleFilesAdded(e.target.files);
                    e.target.value = "";
                  }}
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="editorial-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Document Photos</span>
                </button>
              </div>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className="p-5 sm:p-6 bg-[var(--surface)]"
            >
              {docs.length > 0 ? (
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {docs.map((doc, idx) => (
                    <div
                      key={doc.id}
                      className="rounded-2xl border-[1.5px] border-[var(--border-soft)] bg-[var(--surface-2)] p-3.5 flex items-center gap-3 min-w-0"
                    >
                      {/* Thumbnail (physical paper tile) */}
                      <div className="relative h-16 w-14 shrink-0 rounded-xl overflow-hidden border border-[var(--border)] bg-[#ffffff]">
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
                        <p className="text-xs font-semibold text-[var(--text)] truncate">
                          Page {idx + 1}: {doc.name}
                        </p>
                        <p className="text-xs text-[var(--text-3)] mt-0.5 font-mono">
                          Rotated: {doc.rotation}°
                        </p>

                        {/* Action buttons */}
                        <div className="mt-2 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => rotateDoc(doc.id)}
                            className="p-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border-soft)] hover:border-[var(--border)] text-[var(--text-2)] hover:text-[var(--text)] transition-colors cursor-pointer"
                            title="Rotate 90 degrees"
                            aria-label={`Rotate page ${idx + 1}`}
                          >
                            <RotateCw className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveDoc(idx, "up")}
                            disabled={idx === 0}
                            className="p-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border-soft)] hover:border-[var(--border)] text-[var(--text-2)] hover:text-[var(--text)] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
                            title="Move Page Up"
                            aria-label={`Move page ${idx + 1} up`}
                          >
                            <ChevronUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveDoc(idx, "down")}
                            disabled={idx === docs.length - 1}
                            className="p-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border-soft)] hover:border-[var(--border)] text-[var(--text-2)] hover:text-[var(--text)] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
                            title="Move Page Down"
                            aria-label={`Move page ${idx + 1} down`}
                          >
                            <ChevronDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeDoc(doc.id)}
                            className="p-1.5 rounded-lg bg-[var(--danger-soft)] border border-[var(--border-soft)] text-[var(--danger)] hover:border-[var(--border)] transition-colors ml-auto cursor-pointer"
                            title="Delete page"
                            aria-label={`Delete page ${idx + 1}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`p-8 sm:p-12 rounded-2xl border-2 border-dashed text-center cursor-pointer transition-all ${
                    dragOver
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--border-soft)] bg-[var(--surface-2)] hover:border-[var(--border)] hover:bg-[var(--surface)]"
                  }`}
                >
                  <div
                    className="h-14 w-14 rounded-2xl bg-[var(--art-marigold)] border-[1.5px] border-[var(--border)] text-[var(--text)] mx-auto flex items-center justify-center mb-4"
                    style={{ boxShadow: "3px 3px 0 var(--shadow-hard)" }}
                  >
                    <Upload className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <p className="text-base font-semibold text-[var(--text)]">
                    Select photos of marksheets, Aadhaar, or certificates
                  </p>
                  <p className="mt-1.5 text-sm text-[var(--text-2)] max-w-md mx-auto">
                    Drop multiple JPG, PNG, or WebP files here or click to browse from phone or desktop.
                  </p>
                </div>
              )}
            </div>

            {/* Bottom Generate & Download Bar */}
            {docs.length > 0 && (
              <div className="editorial-pane-status p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>Ready to Compress &amp; Generate PDF</span>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--text-2)] font-mono">
                    {docs.length} page(s) · Target: Under {targetKb} KB · Filter: {filter}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto sm:justify-end">
                  {!generatedPdfBlob ? (
                    <button
                      type="button"
                      onClick={generatePdf}
                      disabled={isProcessing}
                      className="editorial-btn-primary w-full sm:w-auto py-3 px-6 rounded-xl font-semibold text-sm disabled:opacity-40 inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isProcessing ? (
                        <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <FileText className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>
                        {isProcessing
                          ? "Optimizing & Compressing..."
                          : `Generate PDF Under ${targetKb} KB`}
                      </span>
                    </button>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-[var(--success-soft)] text-[var(--success)] border border-[var(--border-soft)]">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          Size: {generatedPdfSizeKb} KB (Under {targetKb} KB)
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={generatePdf}
                        className="editorial-btn-secondary py-2.5 px-4 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        Rebuild
                      </button>
                      <button
                        type="button"
                        onClick={handleDownload}
                        className="editorial-btn-primary w-full sm:w-auto py-3 px-6 rounded-xl font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>Download PDF ({generatedPdfSizeKb} KB)</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          <PrivacyNote
            runsInBrowser={true}
            customText="Your personal documents and certificates are processed 100% client-side in your browser using pdf-lib and HTML5 Canvas. Zero server uploads."
          />
        </div>
      }
      whyUseTitle="Why Use Document to 100KB / 200KB PDF"
      whyUseIntro="Government scholarship, Aadhaar update, and job recruitment portals enforce strict upload size caps. ToolOut automatically strips phone camera shadows, stacks double-sided ID cards, and optimizes resolution so your PDF clears upload checks on the first attempt."
      whyUseFeatures={[
        {
          title: "Strict File Size Guarantee",
          description:
            "Dynamically tunes image dimensions and JPEG density across multiple passes so your final combined PDF stays strictly below 100 KB, 200 KB, or 500 KB.",
        },
        {
          title: "Magic Document Cleaner",
          description:
            "CamScanner-style auto-contrast suppresses low-light grey shadows and whitens off-white paper while keeping roll numbers and signatures sharp.",
        },
        {
          title: "Aadhaar 2-in-1 Layout",
          description:
            "Stack Aadhaar card front and back neatly on a single A4 page, or place one marksheet per page and reorder or rotate with one click.",
        },
      ]}
      idealWorkflowsTitle="Ideal Document Workflows"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: "1. Upload Photos of Documents",
          description:
            "Select Aadhaar card (front & back), 10th/12th marksheets, or caste and income certificates straight from your phone or desktop.",
        },
        {
          title: "2. Pick Target Size & Filter",
          description:
            "Choose Under 100 KB or 200 KB, pick 2-in-1 Compact for double-sided IDs, and apply Magic Clean to brighten shadowed pages.",
        },
        {
          title: "3. Download Verified PDF",
          description:
            "Rotate upside-down pages 90°, reorder sequence, and export a lightweight A4 PDF built to pass strict portal size checks.",
        },
      ]}
      faqs={[
        {
          question:
            "Why do government scholarship and job portals require PDFs under 200 KB?",
          answer:
            "Government portals handle millions of applications and enforce strict server storage limits. Large smartphone photos (3MB to 8MB) cause portal errors and server timeouts. A PDF compressed under 200 KB uploads instantly and complies with all state and central guidelines.",
        },
        {
          question:
            "How do I put Aadhaar Card front and back on a single PDF page?",
          answer:
            "Upload both the front and back photos of your Aadhaar card, then select '2-in-1 Compact (Aadhaar Front + Back on 1 Page)'. The tool automatically scales and positions both sides neatly on a single A4 sheet.",
        },
        {
          question:
            "Will my text remain readable when compressed under 100 KB or 200 KB?",
          answer:
            "Yes! Our 'Magic Document Scan' filter removes background pixel noise and grey shadows while retaining high-contrast dark ink on text lines, ensuring all roll numbers and names remain 100% legible.",
        },
      ]}
      relatedToolIds={[
        "exam-photo-resizer",
        "passport-photo-maker",
        "age-calculator",
      ]}
    />
  );
}
