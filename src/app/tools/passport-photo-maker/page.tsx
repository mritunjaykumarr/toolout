"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Upload, Download, RefreshCw, Sliders, CheckCircle2,
  Sparkles, Camera, Image as ImageIcon, Printer, Grid,
  Scissors, ZoomIn, ZoomOut, Move, FileText
} from "lucide-react";
import confetti from "canvas-confetti";
import { PDFDocument } from "pdf-lib";
import ToolPageWrapper, { type ToolStep, type ToolFeature, type ToolFaq, type RelatedTool } from "@/components/ToolPageWrapper";

interface PassportSpec {
  id: string;
  name: string;
  widthMm: number;
  heightMm: number;
  desc: string;
}

const PASSPORT_SPECS: PassportSpec[] = [
  { id: "india-standard", name: "Indian Passport / Exam (35×45 mm)", widthMm: 35, heightMm: 45, desc: "Standard India, UK, Schengen & Singapore" },
  { id: "us-visa", name: "US Visa / Green Card / OCI (2×2 inch)", widthMm: 50.8, heightMm: 50.8, desc: "Square format 51×51 mm for USA & OCI" },
  { id: "pan-card", name: "PAN Card / Driving License (25×35 mm)", widthMm: 25, heightMm: 35, desc: "Indian statutory identification cards" },
  { id: "stamp-size", name: "Stamp Size Photo (20×25 mm)", widthMm: 20, heightMm: 25, desc: "Small college / application stamp photo" },
];

export default function PassportPhotoMakerPage() {
  const [selectedSpec, setSelectedSpec] = useState<string>("india-standard");
  const [paperFormat, setPaperFormat] = useState<"4x6-8" | "4x6-6" | "a4-16" | "single">("4x6-8");
  const [bgColor, setBgColor] = useState<"original" | "white" | "blue" | "grey">("white");
  const [showBorders, setShowBorders] = useState<boolean>(true);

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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const spec = PASSPORT_SPECS.find((s) => s.id === selectedSpec) || PASSPORT_SPECS[0];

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

  useEffect(() => {
    if (!imgElement) return;
    renderPassportPhotoAndSheet();
  }, [imgElement, selectedSpec, paperFormat, bgColor, showBorders, zoom, panX, panY]);

  const renderPassportPhotoAndSheet = async () => {
    if (!imgElement) return;
    setIsProcessing(true);

    try {
      // 1. Render single passport photo at 300 DPI
      // 1 mm = ~11.811 pixels at 300 DPI
      const dpiMultiplier = 11.811;
      const photoW = Math.round(spec.widthMm * dpiMultiplier);
      const photoH = Math.round(spec.heightMm * dpiMultiplier);

      const singleCanvas = document.createElement("canvas");
      singleCanvas.width = photoW;
      singleCanvas.height = photoH;
      const sCtx = singleCanvas.getContext("2d");
      if (!sCtx) return;

      // Background color
      if (bgColor === "white") {
        sCtx.fillStyle = "#ffffff";
        sCtx.fillRect(0, 0, photoW, photoH);
      } else if (bgColor === "blue") {
        sCtx.fillStyle = "#87ceeb"; // Studio light sky blue
        sCtx.fillRect(0, 0, photoW, photoH);
      } else if (bgColor === "grey") {
        sCtx.fillStyle = "#e2e8f0"; // Studio off-white/light grey
        sCtx.fillRect(0, 0, photoW, photoH);
      }

      // Calculate cropping & zoom/pan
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

      // Light border for cutting if enabled
      if (showBorders) {
        sCtx.strokeStyle = "#cbd5e1";
        sCtx.lineWidth = 2;
        sCtx.strokeRect(1, 1, photoW - 2, photoH - 2);
      }

      const singleUrl = singleCanvas.toDataURL("image/jpeg", 0.95);
      setSinglePhotoUrl(singleUrl);

      // 2. Render sheet canvas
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

      // Fill clean photo paper background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, sheetW, sheetH);

      // Calculate layout grid
      const totalGridW = cols * photoW;
      const totalGridH = rows * photoH;
      const marginX = Math.max(20, (sheetW - totalGridW) / (cols + 1));
      const marginY = Math.max(20, (sheetH - totalGridH) / (rows + 1));

      // Draw photos and cut guides
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const posX = marginX + c * (photoW + marginX);
          const posY = marginY + r * (photoH + marginY);

          ctx.drawImage(singleCanvas, posX, posY, photoW, photoH);

          // Scissor cutting guides outside the photos
          if (showBorders) {
            ctx.strokeStyle = "#94a3b8";
            ctx.setLineDash([4, 4]);
            ctx.lineWidth = 1;
            // Crosshairs / dotted outer bounds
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
      colors: ["#38bdf8", "#4ade80", "#f43f5e"],
    });
  };

  const handleDownloadPdf = async () => {
    const url = paperFormat === "single" ? singlePhotoUrl : sheetPreviewUrl;
    if (!url) return;

    try {
      const pdfDoc = await PDFDocument.create();
      // 4x6 inch = 288 x 432 pt. A4 = 595.28 x 841.89 pt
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
      const blob = new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" });
      const blobUrl = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `passport_photo_sheet_${paperFormat}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.8 },
      });
    } catch (e) {
      console.error(e);
    }
  };

  const steps: ToolStep[] = [
    {
      step: 1,
      title: "Upload Portrait or Selfie",
      desc: "Upload any clear photo. Align the face with zoom and position controls.",
    },
    {
      step: 2,
      title: "Select Photo Size & Sheet Layout",
      desc: "Choose standard 35x45 mm or 2x2 inch, and pick 4x6 photo paper (8 photos) or A4 sheet.",
    },
    {
      step: 3,
      title: "Download Print-Ready PDF / JPEG",
      desc: "Print directly on any inkjet or laser printer with clean scissor cutting guidelines.",
    },
  ];

  const features: ToolFeature[] = [
    {
      icon: Grid,
      title: "4x6 & A4 Grid Sheet Layouts",
      desc: "Automatically arranges 6, 8, or 16 photos with exact margins for standard photo paper and A4 sheets.",
    },
    {
      icon: Scissors,
      title: "Scissor Cutting Guidelines",
      desc: "Adds clean, subtle border marks around each photo so cyber cafes and students can cut straight without ruler measuring.",
    },
    {
      icon: Printer,
      title: "Print-Ready 300 DPI Quality",
      desc: "Exports ultra-sharp 300 DPI graphics matching physical photo lab studio quality.",
    },
    {
      icon: Sparkles,
      title: "Background Color Options",
      desc: "Choose from standard studio plain white, sky blue, or light grey backgrounds required for official documents.",
    },
  ];

  const relatedTools: RelatedTool[] = [
    {
      title: "Govt Exam Photo & Signature Resizer",
      desc: "Compress photos and signatures to exact 20-50 KB with Name & Date stamps.",
      path: "/tools/exam-photo-resizer",
      badge: "Trending",
    },
    {
      title: "Document to 100/200KB PDF",
      desc: "Compress Aadhaar cards, marksheets, and certificates into a single lightweight PDF.",
      path: "/tools/doc-to-pdf",
      badge: "Popular",
    },
    {
      title: "Matrimonial & Job Biodata Maker",
      desc: "Create professional 1-page biodata with photo for marriage or job applications.",
      path: "/tools/biodata-maker",
      badge: "New",
    },
  ];

  const faqs: ToolFaq[] = [
    {
      q: "How many passport photos fit on a 4x6 inch paper?",
      a: "A standard 4x6 inch photo sheet comfortably fits 8 passport size photos (35x45 mm) arranged in 2 columns and 4 rows with cutting borders, or 6 photos in 2x3 grid with extra margins.",
    },
    {
      q: "What paper should I use to print passport photos?",
      a: "For best results, use glossy or matte 4x6 inch inkjet photo paper (180 to 250 GSM) on an Epson, Canon, or HP color printer, or standard A4 paper at cyber cafes.",
    },
    {
      q: "What is the standard passport photo size in India and the US?",
      a: "In India, standard passport, visa, and competitive exam photos are 3.5 cm x 4.5 cm (35 mm x 45 mm). For US Visas, Green Cards, and OCI applications, the standard size is 2 x 2 inches (51 mm x 51 mm) square.",
    },
  ];

  return (
    <ToolPageWrapper
      toolName="Passport Size Photo Maker & Grid Sheet"
      categoryName="PDF & Files"
      tagline="Printable 4×6 (8 Photos) & A4 Sheets with Cutting Borders"
      description="Create studio-quality passport size photos online. Crop to 35×45 mm or 2×2 inch, change backgrounds to clean white or sky blue, and generate printable 8-in-1 sheets on 4×6 photo paper with scissor cut lines."
      privacyNote="All passport photos are processed directly in your browser. No photos are ever uploaded to a remote server."
      steps={steps}
      features={features}
      relatedTools={relatedTools}
      faqs={faqs}
    >
      <div className="space-y-6">
        {/* Top Control Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Spec selector */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 shadow-xs">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Photo Size Standard</label>
            <select
              value={selectedSpec}
              onChange={(e) => setSelectedSpec(e.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
            >
              {PASSPORT_SPECS.map((s) => (
                <option key={s.id} value={s.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                  {s.name}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">{spec.desc}</p>
          </div>

          {/* Paper Format */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 shadow-xs">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Print Paper Format</label>
            <select
              value={paperFormat}
              onChange={(e) => setPaperFormat(e.target.value as any)}
              className="mt-2 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
            >
              <option value="4x6-8" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">4×6 Photo Paper (8 Photos - 2×4 Grid)</option>
              <option value="4x6-6" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">4×6 Photo Paper (6 Photos - 2×3 Grid)</option>
              <option value="a4-16" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">A4 Sheet Paper (16 Photos - 4×4 Grid)</option>
              <option value="single" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Single Photo (1 Individual Passport Photo)</option>
            </select>
            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">Standard for cyber cafe photo printers</p>
          </div>

          {/* Background color */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 shadow-xs">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Background Tint</label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setBgColor("white")}
                className={`py-1.5 px-2 rounded-lg text-xs font-medium border flex items-center justify-center gap-1.5 ${
                  bgColor === "white"
                    ? "border-sky-500 bg-white text-slate-950 font-bold shadow-xs"
                    : "border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                }`}
              >
                <span className="h-3 w-3 rounded-full bg-white border border-slate-300 inline-block" />
                White
              </button>
              <button
                type="button"
                onClick={() => setBgColor("blue")}
                className={`py-1.5 px-2 rounded-lg text-xs font-medium border flex items-center justify-center gap-1.5 ${
                  bgColor === "blue"
                    ? "border-sky-500 bg-sky-400 text-slate-950 font-bold shadow-xs"
                    : "border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                }`}
              >
                <span className="h-3 w-3 rounded-full bg-sky-400 inline-block" />
                Blue
              </button>
              <button
                type="button"
                onClick={() => setBgColor("grey")}
                className={`py-1.5 px-2 rounded-lg text-xs font-medium border flex items-center justify-center gap-1.5 ${
                  bgColor === "grey"
                    ? "border-sky-500 bg-slate-300 text-slate-950 font-bold shadow-xs"
                    : "border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                }`}
              >
                <span className="h-3 w-3 rounded-full bg-slate-300 inline-block" />
                Grey
              </button>
            </div>
          </div>

          {/* Border / Cut marks */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 shadow-xs flex flex-col justify-between">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Cutting Lines</label>
              <div className="mt-2.5 flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400">Scissor cut borders</span>
                <input
                  type="checkbox"
                  checked={showBorders}
                  onChange={(e) => setShowBorders(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-sky-500 focus:ring-0 cursor-pointer"
                />
              </div>
            </div>
            <p className="text-[11px] text-slate-500">Makes cutting straight with scissors effortless.</p>
          </div>
        </div>

        {/* Workspace Split */}
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Upload & Alignment Controls */}
          <div className="lg:col-span-5 space-y-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-5 sm:p-6 shadow-xs">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Camera className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              Upload &amp; Adjust Photo
            </h3>

            {/* Upload Box */}
            <div>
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
                className="w-full flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-sky-500 bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-all text-center cursor-pointer"
              >
                <div className="h-12 w-12 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                  <Upload className="h-6 w-6" />
                </div>
                <p className="mt-3 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                  {file ? "Change Photo" : "Upload Portrait / Selfie"}
                </p>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {file ? file.name : "JPEG, PNG or WebP"}
                </p>
              </button>
            </div>

            {/* Zoom & Position controls */}
            {imgElement && (
              <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <ZoomIn className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" /> Face Zoom
                    </span>
                    <span>{Math.round(zoom * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="2.5"
                    step="0.05"
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="mt-1.5 w-full accent-sky-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <Move className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" /> Vertical Position
                    </span>
                    <span>{panY}px</span>
                  </div>
                  <input
                    type="range"
                    min="-150"
                    max="150"
                    value={panY}
                    onChange={(e) => setPanY(Number(e.target.value))}
                    className="mt-1.5 w-full accent-sky-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <Move className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" /> Horizontal Position
                    </span>
                    <span>{panX}px</span>
                  </div>
                  <input
                    type="range"
                    min="-150"
                    max="150"
                    value={panX}
                    onChange={(e) => setPanX(Number(e.target.value))}
                    className="mt-1.5 w-full accent-sky-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Live Sheet Preview & Export */}
          <div className="lg:col-span-7 space-y-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Printer className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Printable Sheet Preview
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {paperFormat === "single" ? "1 Photo" : paperFormat.startsWith("4x6") ? "4×6 Inch Sheet" : "A4 Sheet"}
              </span>
            </div>

            {/* Display Box */}
            <div className="min-h-[380px] flex flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 text-center overflow-hidden">
              {sheetPreviewUrl ? (
                <div className="relative inline-block border-2 border-slate-400 dark:border-slate-500 rounded shadow-2xl overflow-hidden bg-white max-w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sheetPreviewUrl}
                    alt="Printable passport photo sheet"
                    className="max-h-[360px] w-auto object-contain mx-auto"
                  />
                </div>
              ) : (
                <div className="text-slate-500 space-y-2 p-8">
                  <div className="h-12 w-12 rounded-full bg-slate-200 dark:bg-slate-800 mx-auto flex items-center justify-center text-slate-500 dark:text-slate-400">
                    <Grid className="h-6 w-6" />
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">
                    Upload a portrait to generate your printable sheet
                  </p>
                  <p className="text-[11px] text-slate-500 max-w-xs">
                    Generates 8 photos on standard 4x6 photo paper with cutting lines ready for printing.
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
                className="py-3.5 px-4 rounded-xl font-semibold text-xs sm:text-sm bg-sky-500 hover:bg-sky-400 text-slate-950 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-sky-500/25 flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileText className="h-4 w-4" />
                Download Print-Ready PDF
              </button>

              <button
                type="button"
                onClick={handleDownloadJpeg}
                disabled={!sheetPreviewUrl || isProcessing}
                className="py-3.5 px-4 rounded-xl font-semibold text-xs sm:text-sm bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Download High-Res JPEG
              </button>
            </div>
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
