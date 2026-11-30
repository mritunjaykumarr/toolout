"use client";

import { useState, useRef, useEffect, type DragEvent } from "react";
import {
  Upload,
  Download,
  Camera,
  Printer,
  Grid,
  ZoomIn,
  Move,
  FileText,
  Scissors,
} from "lucide-react";
import confetti from "canvas-confetti";
import { PDFDocument } from "pdf-lib";
import {
  ToolShell,
  StepHeader,
  Select,
  PrivacyNote,
} from "@/components/tool-shell";

interface PassportSpec {
  id: string;
  name: string;
  widthMm: number;
  heightMm: number;
  desc: string;
}

const PASSPORT_SPECS: PassportSpec[] = [
  {
    id: "india-standard",
    name: "Indian Passport / Exam (35×45 mm)",
    widthMm: 35,
    heightMm: 45,
    desc: "Standard India, UK, Schengen & Singapore",
  },
  {
    id: "us-visa",
    name: "US Visa / Green Card / OCI (2×2 inch)",
    widthMm: 50.8,
    heightMm: 50.8,
    desc: "Square format 51×51 mm for USA & OCI",
  },
  {
    id: "pan-card",
    name: "PAN Card / Driving License (25×35 mm)",
    widthMm: 25,
    heightMm: 35,
    desc: "Indian statutory identification cards",
  },
  {
    id: "stamp-size",
    name: "Stamp Size Photo (20×25 mm)",
    widthMm: 20,
    heightMm: 25,
    desc: "Small college / application stamp photo",
  },
];

export default function PassportPhotoMakerPage() {
  const [selectedSpec, setSelectedSpec] = useState<string>("india-standard");
  const [paperFormat, setPaperFormat] = useState<
    "4x6-8" | "4x6-6" | "a4-16" | "single"
  >("4x6-8");
  const [bgColor, setBgColor] = useState<"original" | "white" | "blue" | "grey">(
    "white"
  );
  const [showBorders, setShowBorders] = useState<boolean>(true);
  const [dragOver, setDragOver] = useState<boolean>(false);

  // Zoom & Pan
  const [zoom, setZoom] = useState<number>(1);
  const [panX, setPanX] = useState<number>(0);
  const [panY, setPanY] = useState<number>(0);

  // Image source
  const [file, setFile] = useState<File | null>(null);
  const [imgElement, setImgElement] = useState<HTMLImageElement | null>(null);

  // Output
  const [sheetPreviewUrl, setSheetPreviewUrl] = useState<string | null>(null);
  const [singlePhotoUrl, setSinglePhotoUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const spec =
    PASSPORT_SPECS.find((s) => s.id === selectedSpec) || PASSPORT_SPECS[0];

  const handleFileSelect = (selected: File) => {
    if (!selected.type.startsWith("image/")) return;
    setFile(selected);
    const url = URL.createObjectURL(selected);
    const img = new Image();
    img.onload = () => {
      setImgElement(img);
      setZoom(1);
      setPanX(0);
      setPanY(0);
    };
    img.src = url;
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) handleFileSelect(dropped);
  };

  const renderPassportPhotoAndSheet = async () => {
    if (!imgElement) return;
    setIsProcessing(true);

    try {
      // 1. Render single passport photo at 300 DPI (1 mm = ~11.811 px)
      const dpiMultiplier = 11.811;
      const photoW = Math.round(spec.widthMm * dpiMultiplier);
      const photoH = Math.round(spec.heightMm * dpiMultiplier);

      const singleCanvas = document.createElement("canvas");
      singleCanvas.width = photoW;
      singleCanvas.height = photoH;
      const sCtx = singleCanvas.getContext("2d");
      if (!sCtx) return;

      // Background color on printable photo canvas
      if (bgColor === "white") {
        sCtx.fillStyle = "#ffffff";
        sCtx.fillRect(0, 0, photoW, photoH);
      } else if (bgColor === "blue") {
        sCtx.fillStyle = "#87ceeb";
        sCtx.fillRect(0, 0, photoW, photoH);
      } else if (bgColor === "grey") {
        sCtx.fillStyle = "#e2e8f0";
        sCtx.fillRect(0, 0, photoW, photoH);
      }

      const imgAspect = imgElement.width / imgElement.height;
      const targetAspect = photoW / photoH;

      let baseW = photoW;
      let baseH = photoH;
      if (imgAspect > targetAspect) {
        baseW = photoH * imgAspect;
      } else {
        baseH = photoW / imgAspect;
      }

      const drawW = baseW * zoom;
      const drawH = baseH * zoom;
      const drawX = (photoW - drawW) / 2 + panX;
      const drawY = (photoH - drawH) / 2 + panY;

      sCtx.drawImage(imgElement, drawX, drawY, drawW, drawH);

      if (showBorders) {
        sCtx.strokeStyle = "#cbd5e1";
        sCtx.lineWidth = 2;
        sCtx.strokeRect(1, 1, photoW - 2, photoH - 2);
      }

      const singleUrl = singleCanvas.toDataURL("image/jpeg", 0.95);
      setSinglePhotoUrl(singleUrl);

      // 2. Render printable sheet canvas
      let sheetW = 1200; // 4x6 at 300 DPI = 1200 x 1800 px
      let sheetH = 1800;
      let cols = 2;
      let rows = 4;

      if (paperFormat === "4x6-6") {
        cols = 2;
        rows = 3;
      } else if (paperFormat === "a4-16") {
        sheetW = 2480; // A4 at 300 DPI
        sheetH = 3508;
        cols = 4;
        rows = 4;
      } else if (paperFormat === "single") {
        setSheetPreviewUrl(singleUrl);
        setIsProcessing(false);
        return;
      }

      const sheetCanvas = document.createElement("canvas");
      sheetCanvas.width = sheetW;
      sheetCanvas.height = sheetH;
      const ctx = sheetCanvas.getContext("2d");
      if (!ctx) return;

      // Authentic white photo paper sheet fill
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, sheetW, sheetH);

      const totalGridW = cols * photoW;
      const totalGridH = rows * photoH;
      const marginX = Math.max(20, (sheetW - totalGridW) / (cols + 1));
      const marginY = Math.max(20, (sheetH - totalGridH) / (rows + 1));

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const posX = marginX + c * (photoW + marginX);
          const posY = marginY + r * (photoH + marginY);

          ctx.drawImage(singleCanvas, posX, posY, photoW, photoH);

          if (showBorders) {
            ctx.strokeStyle = "#94a3b8";
            ctx.setLineDash([4, 4]);
            ctx.lineWidth = 1;
            ctx.strokeRect(posX - 4, posY - 4, photoW + 8, photoH + 8);
            ctx.setLineDash([]);
          }
        }
      }

      const sheetUrl = sheetCanvas.toDataURL("image/jpeg", 0.95);
      setSheetPreviewUrl(sheetUrl);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    if (!imgElement) return;
    const timer = setTimeout(() => {
      renderPassportPhotoAndSheet();
    }, 16);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    imgElement,
    selectedSpec,
    paperFormat,
    bgColor,
    showBorders,
    zoom,
    panX,
    panY,
  ]);

  const handleDownloadJpeg = () => {
    const url = paperFormat === "single" ? singlePhotoUrl : sheetPreviewUrl;
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `passport_photo_sheet_${paperFormat}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
    });
  };

  const handleDownloadPdf = async () => {
    const url = paperFormat === "single" ? singlePhotoUrl : sheetPreviewUrl;
    if (!url) return;

    try {
      const pdfDoc = await PDFDocument.create();
      let pageW = 288;
      let pageH = 432;
      if (paperFormat === "a4-16") {
        pageW = 595.28;
        pageH = 841.89;
      }

      const page = pdfDoc.addPage([pageW, pageH]);
      const imgBytes = await fetch(url).then((res) => res.arrayBuffer());
      const pdfImg = await pdfDoc.embedJpg(imgBytes);

      page.drawImage(pdfImg, {
        x: 0,
        y: 0,
        width: pageW,
        height: pageH,
      });

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes as unknown as BlobPart], {
        type: "application/pdf",
      });
      const blobUrl = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `passport_photo_sheet_${paperFormat}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);

      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.8 },
      });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <ToolShell
      breadcrumbs={[
        { label: "PDF & Files", href: "/tools" },
        { label: "Passport Photo Grid Sheet" },
      ]}
      eyebrow="PDF & FILES · 300 DPI PRINT STUDIO"
      title="Passport Size Photo Grid Sheet."
      italicTitleWord="Grid Sheet."
      description="Crop portraits to 35×45 mm or 2×2 inch, choose studio backgrounds, and export printable 4×6 (8 photos) or A4 sheets with scissor cut lines."
      icon={<Camera className="w-7 h-7 text-[var(--text)]" />}
      iconBgColor="var(--art-blush)"
      processingMode="client"
      badges={[
        { label: "300 DPI Print Quality", variant: "success" },
        { label: "4×6 & A4 Grid Sheets", variant: "neutral" },
      ]}
      workspace={
        <div className="space-y-6">
          {/* Top Control Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Spec selector */}
            <div
              className="rounded-[18px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col justify-between gap-2"
              style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
            >
              <div>
                <label
                  htmlFor="passport-spec-select"
                  className="text-xs font-semibold uppercase tracking-wider text-[var(--text-2)] block mb-2"
                >
                  Photo Size Standard
                </label>
                <Select
                  id="passport-spec-select"
                  value={selectedSpec}
                  onChange={(e) => setSelectedSpec(e.target.value)}
                >
                  {PASSPORT_SPECS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </Select>
              </div>
              <p className="text-xs text-[var(--text-3)]">{spec.desc}</p>
            </div>

            {/* Paper Format */}
            <div
              className="rounded-[18px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col justify-between gap-2"
              style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
            >
              <div>
                <label
                  htmlFor="passport-paper-select"
                  className="text-xs font-semibold uppercase tracking-wider text-[var(--text-2)] block mb-2"
                >
                  Print Paper Format
                </label>
                <Select
                  id="passport-paper-select"
                  value={paperFormat}
                  onChange={(e) =>
                    setPaperFormat(
                      e.target.value as "4x6-8" | "4x6-6" | "a4-16" | "single"
                    )
                  }
                >
                  <option value="4x6-8">
                    4×6 Photo Paper (8 Photos - 2×4 Grid)
                  </option>
                  <option value="4x6-6">
                    4×6 Photo Paper (6 Photos - 2×3 Grid)
                  </option>
                  <option value="a4-16">
                    A4 Sheet Paper (16 Photos - 4×4 Grid)
                  </option>
                  <option value="single">
                    Single Photo (1 Individual Passport Photo)
                  </option>
                </Select>
              </div>
              <p className="text-xs text-[var(--text-3)]">
                Standard for cyber cafe &amp; studio photo printers.
              </p>
            </div>

            {/* Background color */}
            <div
              className="rounded-[18px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col justify-between gap-2"
              style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-2)] block">
                Background Tint
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "white", label: "White", swatch: "#ffffff" },
                    { id: "blue", label: "Blue", swatch: "#87ceeb" },
                    { id: "grey", label: "Grey", swatch: "#e2e8f0" },
                  ] as const
                ).map((item) => {
                  const active = bgColor === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setBgColor(item.id)}
                      aria-pressed={active}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border-[1.5px] flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        active
                          ? "bg-[var(--text)] text-[var(--bg)] border-[var(--border)] shadow-[2px_2px_0_var(--shadow-hard)]"
                          : "bg-[var(--surface-2)] text-[var(--text)] border-[var(--border-soft)] hover:border-[var(--border)]"
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-[var(--border)] shrink-0"
                        style={{ backgroundColor: item.swatch }}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[var(--text-3)]">
                Applied around transparent or cropped edges.
              </p>
            </div>

            {/* Border / Cut marks */}
            <div
              className="rounded-[18px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col justify-between gap-2"
              style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
            >
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-2)] block mb-2">
                  Cutting Lines
                </span>
                <label className="flex items-center justify-between gap-2 py-2 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] cursor-pointer">
                  <span className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5">
                    <Scissors className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>Scissor cut borders</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={showBorders}
                    onChange={(e) => setShowBorders(e.target.checked)}
                    className="h-4 w-4 rounded border-[var(--border)] accent-[var(--accent)] cursor-pointer"
                  />
                </label>
              </div>
              <p className="text-xs text-[var(--text-3)]">
                Makes cutting straight with scissors effortless.
              </p>
            </div>
          </div>

          {/* Workspace Split */}
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* Upload & Alignment Controls */}
            <div
              className="lg:col-span-5 space-y-5 rounded-[18px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 min-w-0"
              style={{ boxShadow: "5px 5px 0 var(--shadow-hard)" }}
            >
              <StepHeader
                step={1}
                title="Upload & Adjust Photo"
                subtitle="Frame face inside crop"
              />

              {/* Upload Box */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFileSelect(f);
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`w-full flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed transition-all text-center cursor-pointer ${
                    dragOver
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--border-soft)] bg-[var(--surface-2)] hover:border-[var(--border)] hover:bg-[var(--surface)]"
                  }`}
                >
                  <div
                    className="h-12 w-12 rounded-2xl bg-[var(--art-marigold)] border-[1.5px] border-[var(--border)] text-[var(--text)] flex items-center justify-center"
                    style={{ boxShadow: "3px 3px 0 var(--shadow-hard)" }}
                  >
                    <Upload className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[var(--text)]">
                    {file ? "Change Photo" : "Upload Portrait / Selfie"}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-2)] truncate max-w-full">
                    {file ? file.name : "Drop or browse JPEG, PNG, or WebP"}
                  </p>
                </button>
              </div>

              {/* Zoom & Position controls */}
              {imgElement && (
                <div className="space-y-4 pt-3 border-t border-[var(--border-soft)]">
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-[var(--text-2)] mb-1.5">
                      <span className="flex items-center gap-1.5">
                        <ZoomIn className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                        <span>Face Zoom</span>
                      </span>
                      <span className="font-mono text-[var(--text)]">
                        {Math.round(zoom * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="2.5"
                      step="0.05"
                      value={zoom}
                      onChange={(e) => setZoom(Number(e.target.value))}
                      aria-label="Face Zoom"
                      className="w-full accent-[var(--accent)] cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold text-[var(--text-2)] mb-1.5">
                      <span className="flex items-center gap-1.5">
                        <Move className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                        <span>Vertical Position</span>
                      </span>
                      <span className="font-mono text-[var(--text)]">
                        {panY}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-150"
                      max="150"
                      value={panY}
                      onChange={(e) => setPanY(Number(e.target.value))}
                      aria-label="Vertical Position"
                      className="w-full accent-[var(--accent)] cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold text-[var(--text-2)] mb-1.5">
                      <span className="flex items-center gap-1.5">
                        <Move className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                        <span>Horizontal Position</span>
                      </span>
                      <span className="font-mono text-[var(--text)]">
                        {panX}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-150"
                      max="150"
                      value={panX}
                      onChange={(e) => setPanX(Number(e.target.value))}
                      aria-label="Horizontal Position"
                      className="w-full accent-[var(--accent)] cursor-pointer"
                    />
                  </div>
                </div>
              )}

              <PrivacyNote
                runsInBrowser={true}
                customText="All passport photos are processed directly in your browser. No photos are ever uploaded to a remote server."
              />
            </div>

            {/* Live Sheet Preview & Export */}
            <div
              className="lg:col-span-7 space-y-5 rounded-[18px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 min-w-0"
              style={{ boxShadow: "5px 5px 0 var(--shadow-hard)" }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-soft)]">
                <h2 className="text-sm font-bold text-[var(--text)] flex items-center gap-2 m-0">
                  <Printer className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>Printable Sheet Preview</span>
                </h2>
                <span className="text-xs font-mono font-semibold text-[var(--text-2)] bg-[var(--surface-2)] border border-[var(--border-soft)] px-2.5 py-1 rounded-lg">
                  {paperFormat === "single"
                    ? "1 Photo"
                    : paperFormat.startsWith("4x6")
                    ? "4×6 Inch Sheet"
                    : "A4 Sheet"}
                </span>
              </div>

              {/* Display Box (Warm sand stage wrapping authentic white printable sheet) */}
              <div className="min-h-[380px] flex flex-col items-center justify-center rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--art-sand)] p-5 text-center overflow-hidden">
                {sheetPreviewUrl ? (
                  <div
                    className="relative inline-block border-[1.5px] border-[var(--border)] rounded-lg overflow-hidden bg-[#ffffff] max-w-full"
                    style={{ boxShadow: "5px 5px 0 var(--shadow-hard)" }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={sheetPreviewUrl}
                      alt="Printable passport photo sheet"
                      className="max-h-[360px] w-auto object-contain mx-auto block"
                    />
                  </div>
                ) : (
                  <div className="space-y-3 p-6 max-w-sm">
                    <div
                      className="h-14 w-14 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] mx-auto flex items-center justify-center text-[var(--text)]"
                      style={{ boxShadow: "3px 3px 0 var(--shadow-hard)" }}
                    >
                      <Grid className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <p className="text-sm font-semibold text-[var(--text)]">
                      Upload a portrait to generate your printable sheet
                    </p>
                    <p className="text-xs text-[var(--text-2)] leading-relaxed">
                      Generates 8 photos on standard 4×6 photo paper or 16 on A4 with cutting lines ready for printing.
                    </p>
                  </div>
                )}
              </div>

              {/* Download Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={!sheetPreviewUrl || isProcessing}
                  className="editorial-btn-primary py-3.5 px-4 rounded-xl font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>Download Print-Ready PDF</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadJpeg}
                  disabled={!sheetPreviewUrl || isProcessing}
                  className="editorial-btn-secondary py-3.5 px-4 rounded-xl font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download High-Res JPEG</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      }
      whyUseTitle="Why Use Passport Photo Grid Sheet"
      whyUseIntro="Create studio-grade 300 DPI passport size photos and multi-photo print sheets directly in your browser without paying per-sheet software fees or uploading portraits to external servers."
      whyUseFeatures={[
        {
          title: "4×6 & A4 Grid Sheet Layouts",
          description:
            "Automatically arranges 6, 8, or 16 photos with exact margins for standard 4×6 inkjet photo paper and A4 sheets.",
        },
        {
          title: "Scissor Cutting Guidelines",
          description:
            "Adds subtle dashed cutting guides around every photo so cyber cafes and applicants can trim cleanly without a ruler.",
        },
        {
          title: "Print-Ready 300 DPI Quality",
          description:
            "Exports crisp 300 DPI PDF and JPEG sheets alongside studio plain white, sky blue, or light grey background options.",
        },
      ]}
      idealWorkflowsTitle="Ideal Print & Application Workflows"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: "1. Upload Portrait or Selfie",
          description:
            "Upload any clear front-facing portrait and center the face cleanly using interactive zoom and pan sliders.",
        },
        {
          title: "2. Pick Size & Paper Layout",
          description:
            "Choose 35×45 mm (India/Schengen) or 2×2 inch (US Visa/OCI), then pick 4×6 photo paper (8 photos) or A4 (16 photos).",
        },
        {
          title: "3. Print & Trim Cleanly",
          description:
            "Download a print-ready PDF or JPEG sheet and print on any inkjet or laser printer with clean scissor cut borders.",
        },
      ]}
      faqs={[
        {
          question: "How many passport photos fit on a 4x6 inch paper?",
          answer:
            "A standard 4x6 inch photo sheet comfortably fits 8 passport size photos (35x45 mm) arranged in 2 columns and 4 rows with cutting borders, or 6 photos in 2x3 grid with extra margins.",
        },
        {
          question: "What paper should I use to print passport photos?",
          answer:
            "For best results, use glossy or matte 4x6 inch inkjet photo paper (180 to 250 GSM) on an Epson, Canon, or HP color printer, or standard A4 paper at cyber cafes.",
        },
        {
          question:
            "What is the standard passport photo size in India and the US?",
          answer:
            "In India, standard passport, visa, and competitive exam photos are 3.5 cm x 4.5 cm (35 mm x 45 mm). For US Visas, Green Cards, and OCI applications, the standard size is 2 x 2 inches (51 mm x 51 mm) square.",
        },
      ]}
      relatedToolIds={[
        "exam-photo-resizer",
        "doc-to-pdf",
        "biodata-maker",
      ]}
    />
  );
}
