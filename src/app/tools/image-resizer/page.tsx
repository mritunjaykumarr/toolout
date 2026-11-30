"use client";

import { useState, useRef, useEffect, type DragEvent } from "react";
import Link from "next/link";
import {
  Upload,
  Download,
  RefreshCw,
  Image as ImageIcon,
  Minimize2,
  Maximize2,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Lock,
  Unlock,
  Eye,
  ArrowUpRight,
} from "lucide-react";
import confetti from "canvas-confetti";
import EmptyState from "@/components/EmptyState";
import { ToolShell, Input, PrivacyNote } from "@/components/tool-shell";
import { imageFileError, imageDimensionsError } from "@/lib/imageValidation";
import { trackToolEvent } from "@/lib/toolAnalytics";

interface DimensionPreset {
  label: string;
  category: string;
  width: number;
  height: number;
}

const PRESETS: DimensionPreset[] = [
  { label: "Instagram Square (1:1)", category: "Social", width: 1080, height: 1080 },
  { label: "Story / Reel (9:16)", category: "Social", width: 1080, height: 1920 },
  { label: "YouTube Thumbnail (16:9)", category: "Video", width: 1280, height: 720 },
  { label: "Twitter / X Banner (3:1)", category: "Social", width: 1500, height: 500 },
  { label: "Full HD (1080p)", category: "Display", width: 1920, height: 1080 },
  { label: "HD Standard (720p)", category: "Display", width: 1280, height: 720 },
  { label: "Avatar / Profile Icon", category: "General", width: 400, height: 400 },
  { label: "Email Header (3:2)", category: "General", width: 600, height: 400 },
];

export default function ImageResizerPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [originalWidth, setOriginalWidth] = useState<number>(0);
  const [originalHeight, setOriginalHeight] = useState<number>(0);
  const [originalSize, setOriginalSize] = useState<number>(0);
  const [dragOver, setDragOver] = useState<boolean>(false);

  // Resize Controls
  const [targetWidth, setTargetWidth] = useState<number>(0);
  const [targetHeight, setTargetHeight] = useState<number>(0);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [resizePercent, setResizePercent] = useState<number>(100);

  // Compression Controls
  const [quality, setQuality] = useState<number>(80);
  const [outputFormat, setOutputFormat] = useState<
    "image/jpeg" | "image/png" | "image/webp"
  >("image/webp");

  // Output Result State
  const [processedBlob, setProcessedBlob] = useState<Blob | null>(null);
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);
  const [processedKey, setProcessedKey] = useState("");
  const outputIsCurrent =
    processedKey === `${targetWidth}:${targetHeight}:${quality}:${outputFormat}`;
  const [processedSize, setProcessedSize] = useState<number>(0);
  const [processing, setProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const imageElementRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const generation = useRef(0);
  const completed = useRef(false);
  const inputUrl = useRef<string | null>(null);
  const outputUrl = useRef<string | null>(null);
  const opened = useRef(false);

  useEffect(() => {
    if (!opened.current) {
      trackToolEvent("tool_opened", "image-resizer");
      opened.current = true;
    }
    return () => {
      generation.current++;
      if (inputUrl.current) URL.revokeObjectURL(inputUrl.current);
      if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
    };
  }, []);

  // Selecting another file invalidates pending decodes/encodes and old downloads.
  const handleFileChange = (selectedFile: File) => {
    const job = ++generation.current;
    completed.current = false;
    imageElementRef.current = null;
    if (inputUrl.current) URL.revokeObjectURL(inputUrl.current);
    if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
    inputUrl.current = outputUrl.current = null;
    setFile(null);
    setPreviewUrl(null);
    setProcessedUrl(null);
    setProcessedBlob(null);
    setProcessedSize(0);
    setOriginalSize(0);
    setProcessing(false);
    const validationError = imageFileError(selectedFile);
    setError(validationError);
    if (validationError) {
      trackToolEvent("tool_processing_failed", "image-resizer");
      return;
    }
    trackToolEvent("file_upload_started", "image-resizer");
    const objectUrl = URL.createObjectURL(selectedFile);
    inputUrl.current = objectUrl;
    const img = new Image();
    img.onerror = () => {
      if (job !== generation.current) return;
      URL.revokeObjectURL(objectUrl);
      inputUrl.current = null;
      setError(
        "This image could not be decoded. Try another JPG, PNG or WebP file."
      );
      trackToolEvent("tool_processing_failed", "image-resizer");
    };
    img.onload = () => {
      if (job !== generation.current) return;
      const dimensionError = imageDimensionsError(
        img.naturalWidth,
        img.naturalHeight
      );
      if (dimensionError) {
        URL.revokeObjectURL(objectUrl);
        inputUrl.current = null;
        setError(dimensionError);
        trackToolEvent("tool_processing_failed", "image-resizer");
        return;
      }
      imageElementRef.current = img;
      setFile(selectedFile);
      setOriginalSize(selectedFile.size);
      setPreviewUrl(objectUrl);
      setOriginalWidth(img.naturalWidth);
      setOriginalHeight(img.naturalHeight);
      setTargetWidth(img.naturalWidth);
      setTargetHeight(img.naturalHeight);
      setResizePercent(100);
      processImage(
        img,
        img.naturalWidth,
        img.naturalHeight,
        quality,
        outputFormat
      );
    };
    img.src = objectUrl;
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFileChange(f);
  };

  // Width input change with aspect ratio locking
  const handleWidthChange = (newWidth: number) => {
    setTargetWidth(newWidth);
    if (lockAspect && originalWidth > 0 && originalHeight > 0) {
      const ratio = originalHeight / originalWidth;
      setTargetHeight(Math.round(newWidth * ratio));
    }
  };

  // Height input change with aspect ratio locking
  const handleHeightChange = (newHeight: number) => {
    setTargetHeight(newHeight);
    if (lockAspect && originalWidth > 0 && originalHeight > 0) {
      const ratio = originalWidth / originalHeight;
      setTargetWidth(Math.round(newHeight * ratio));
    }
  };

  // Percent scale shortcuts (25%, 50%, 75%, 100%)
  const applyPercentScale = (pct: number) => {
    setResizePercent(pct);
    if (originalWidth > 0 && originalHeight > 0) {
      const factor = pct / 100;
      setTargetWidth(Math.round(originalWidth * factor));
      setTargetHeight(Math.round(originalHeight * factor));
    }
  };

  // Preset dimension shortcut
  const applyPreset = (preset: DimensionPreset) => {
    setLockAspect(false);
    setTargetWidth(preset.width);
    setTargetHeight(preset.height);
  };

  // Core Processing Engine via HTML5 Canvas
  const processImage = (
    img: HTMLImageElement | null = imageElementRef.current,
    w = targetWidth,
    h = targetHeight,
    q = quality,
    fmt = outputFormat
  ) => {
    if (!img) return;
    const job = ++generation.current;
    const dimensionError = imageDimensionsError(w, h);
    if (dimensionError) {
      setError(dimensionError);
      setProcessedUrl(null);
      setProcessedBlob(null);
      setProcessing(false);
      return;
    }
    setProcessing(true);
    setError(null);

    try {
      const canvas = canvasRef.current || document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;

      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not obtain Canvas 2D context");

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.clearRect(0, 0, w, h);

      // JPEG fills transparent areas with white
      if (fmt === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
      }

      ctx.drawImage(img, 0, 0, w, h);

      const qNormalized = fmt === "image/png" ? undefined : q / 100;

      canvas.toBlob(
        (blob) => {
          if (job !== generation.current) return;
          if (!blob || blob.type !== fmt) {
            setError("Failed to compress image. Try smaller dimensions.");
            setProcessedUrl(null);
            setProcessedBlob(null);
            trackToolEvent("tool_processing_failed", "image-resizer");
            setProcessing(false);
            return;
          }
          if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
          const newUrl = URL.createObjectURL(blob);
          outputUrl.current = newUrl;
          if (!completed.current) {
            trackToolEvent("tool_processing_completed", "image-resizer");
            completed.current = true;
          }
          setProcessedKey(`${w}:${h}:${q}:${fmt}`);
          setProcessedBlob(blob);
          setProcessedUrl(newUrl);
          setProcessedSize(blob.size);
          setProcessing(false);
        },
        fmt,
        qNormalized
      );
    } catch {
      setProcessedUrl(null);
      setProcessedBlob(null);
      trackToolEvent("tool_processing_failed", "image-resizer");
      setError("Failed to process image. Try smaller dimensions or another file.");
      setProcessing(false);
    }
  };

  // Trigger re-processing when controls change
  useEffect(() => {
    if (imageElementRef.current) {
      generation.current++;
      const debounceTimer = setTimeout(() => {
        processImage();
      }, 150);
      return () => clearTimeout(debounceTimer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetWidth, targetHeight, quality, outputFormat]);

  const celebrate = () => {
    confetti({
      particleCount: 60,
      spread: 60,
      origin: { y: 0.6 },
    });
  };

  const handleDownload = () => {
    if (!processedUrl || !file || processing || error || !outputIsCurrent) return;
    const ext =
      outputFormat === "image/jpeg"
        ? "jpg"
        : outputFormat === "image/png"
        ? "png"
        : "webp";
    const baseName = file.name.replace(/\.[^/.]+$/, "");
    const link = document.createElement("a");
    link.href = processedUrl;
    link.download = `${baseName}_${targetWidth}x${targetHeight}.${ext}`;
    link.click();
    trackToolEvent("output_downloaded", "image-resizer");
    celebrate();
  };

  const formatBytes = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const percentSaved =
    originalSize > 0 && processedSize > 0
      ? Math.round(((originalSize - processedSize) / originalSize) * 100)
      : 0;

  return (
    <ToolShell
      breadcrumbs={[
        { label: "PDF & Files", href: "/tools" },
        { label: "Image Compressor & Resizer" },
      ]}
      eyebrow="PDF & FILES · CLIENT-SIDE MULTIMEDIA ENGINE"
      title="Image Compressor & Resizer."
      italicTitleWord="Resizer."
      description="Adjust image file size, resize to exact pixel dimensions, and convert to WebP, JPG, or PNG locally on your device with zero file uploads."
      icon={<Minimize2 className="w-7 h-7 text-[var(--text)]" />}
      iconBgColor="var(--art-marigold)"
      processingMode="client"
      badges={[
        { label: "WebP · JPG · PNG", variant: "success" },
        { label: "Up to 20 MB / 24 MP", variant: "neutral" },
      ]}
      workspace={
        <div className="space-y-6">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-4 rounded-2xl bg-[var(--danger-soft)] text-[var(--danger)] border-[1.5px] border-[var(--border)] text-sm font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {/* Main Workspace Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Adjustment Controls */}
            <div className="lg:col-span-5 space-y-6 min-w-0">
              {/* File Upload Dropzone */}
              <div
                className="p-5 sm:p-6 rounded-[18px] bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-4"
                style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
              >
                <h2 className="text-sm font-bold text-[var(--text)] flex items-center gap-2 m-0">
                  <Upload className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>1. Choose Source Image</span>
                </h2>

                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
                    dragOver
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--border-soft)] bg-[var(--surface-2)] hover:border-[var(--border)] hover:bg-[var(--surface)]"
                  }`}
                >
                  <ImageIcon
                    className="w-8 h-8 text-[var(--accent)] mb-2"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold text-[var(--text)] mb-1 break-all">
                    {file ? file.name : "Click or drop an image to begin"}
                  </span>
                  <span className="text-xs text-[var(--text-3)] font-mono">
                    {file
                      ? `${formatBytes(originalSize)} · ${originalWidth}×${originalHeight}px`
                      : "JPG, PNG, WebP, GIF, SVG · up to 20 MB / 24 MP"}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFileChange(f);
                    }}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Dimension Resizer Controls */}
              {file && (
                <div
                  className="p-5 sm:p-6 rounded-[18px] bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-5"
                  style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h2 className="text-sm font-bold text-[var(--text)] flex items-center gap-2 m-0">
                      <Maximize2 className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                      <span>2. Dimension Resizing</span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => setLockAspect(!lockAspect)}
                      aria-pressed={lockAspect}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border transition-colors cursor-pointer ${
                        lockAspect
                          ? "bg-[var(--success-soft)] border-[var(--border)] text-[var(--success)]"
                          : "bg-[var(--surface-2)] border-[var(--border-soft)] text-[var(--text-2)]"
                      }`}
                      title={
                        lockAspect ? "Aspect ratio locked" : "Aspect ratio unlocked"
                      }
                    >
                      {lockAspect ? (
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{lockAspect ? "Locked Ratio" : "Free Scale"}</span>
                    </button>
                  </div>

                  {/* Exact Width x Height Inputs */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="resize-width-input"
                        className="block text-xs font-semibold text-[var(--text-2)] mb-1.5"
                      >
                        Width (px)
                      </label>
                      <Input
                        id="resize-width-input"
                        type="number"
                        min={10}
                        max={10000}
                        value={targetWidth}
                        onChange={(e) =>
                          handleWidthChange(parseInt(e.target.value) || 0)
                        }
                        className="font-mono"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="resize-height-input"
                        className="block text-xs font-semibold text-[var(--text-2)] mb-1.5"
                      >
                        Height (px)
                      </label>
                      <Input
                        id="resize-height-input"
                        type="number"
                        min={10}
                        max={10000}
                        value={targetHeight}
                        onChange={(e) =>
                          handleHeightChange(parseInt(e.target.value) || 0)
                        }
                        className="font-mono"
                      />
                    </div>
                  </div>

                  {/* Quick Percentage Shortcuts */}
                  <div>
                    <div className="text-xs text-[var(--text-2)] mb-2 flex items-center justify-between">
                      <span className="font-semibold">Quick Scale Percentage</span>
                      <span className="font-mono text-[var(--text)] font-bold">
                        {resizePercent}%
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {[25, 50, 75, 100].map((pct) => {
                        const active = resizePercent === pct;
                        return (
                          <button
                            key={pct}
                            type="button"
                            onClick={() => applyPercentScale(pct)}
                            aria-pressed={active}
                            className={`py-2 rounded-xl text-xs font-mono font-semibold border-[1.5px] transition-colors cursor-pointer ${
                              active
                                ? "bg-[var(--text)] text-[var(--bg)] border-[var(--border)] shadow-[2px_2px_0_var(--shadow-hard)]"
                                : "bg-[var(--surface-2)] border-[var(--border-soft)] text-[var(--text-2)] hover:border-[var(--border)] hover:text-[var(--text)]"
                            }`}
                          >
                            {pct}%
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Popular Social Media Presets */}
                  <div>
                    <span className="block text-xs font-semibold text-[var(--text-2)] mb-2">
                      Social &amp; Web Dimension Presets
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                      {PRESETS.map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => applyPreset(p)}
                          className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] hover:border-[var(--border)] hover:bg-[var(--surface)] text-left transition-colors cursor-pointer"
                        >
                          <div className="text-xs font-semibold text-[var(--text)] line-clamp-1">
                            {p.label}
                          </div>
                          <div className="text-xs text-[var(--text-3)] font-mono">
                            {p.width} × {p.height} px
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Compression & Format Controls */}
              {file && (
                <div
                  className="p-5 sm:p-6 rounded-[18px] bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-5"
                  style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
                >
                  <h2 className="text-sm font-bold text-[var(--text)] flex items-center gap-2 m-0">
                    <Sliders className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>3. Compression &amp; Format</span>
                  </h2>

                  {/* Format Selector */}
                  <div>
                    <span className="block text-xs font-semibold text-[var(--text-2)] mb-2">
                      Output File Format
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        {
                          id: "image/webp",
                          label: "WEBP",
                          desc: "Best size",
                        },
                        {
                          id: "image/jpeg",
                          label: "JPG",
                          desc: "Universal",
                        },
                        {
                          id: "image/png",
                          label: "PNG",
                          desc: "Lossless",
                        },
                      ].map((fmt) => {
                        const active = outputFormat === fmt.id;
                        return (
                          <button
                            key={fmt.id}
                            type="button"
                            onClick={() =>
                              setOutputFormat(
                                fmt.id as
                                  | "image/webp"
                                  | "image/jpeg"
                                  | "image/png"
                              )
                            }
                            aria-pressed={active}
                            className={`p-2.5 rounded-xl border-[1.5px] text-center transition-all cursor-pointer ${
                              active
                                ? "bg-[var(--text)] text-[var(--bg)] border-[var(--border)] shadow-[2px_2px_0_var(--shadow-hard)]"
                                : "bg-[var(--surface-2)] border-[var(--border-soft)] text-[var(--text)] hover:border-[var(--border)]"
                            }`}
                          >
                            <div className="text-xs font-bold">{fmt.label}</div>
                            <div
                              className={`text-xs ${
                                active
                                  ? "opacity-85"
                                  : "text-[var(--text-3)]"
                              }`}
                            >
                              {fmt.desc}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quality Slider (hidden for PNG) */}
                  {outputFormat !== "image/png" && (
                    <div>
                      <div className="flex items-center justify-between text-xs mb-2">
                        <label
                          htmlFor="quality-slider"
                          className="font-semibold text-[var(--text-2)]"
                        >
                          Compression Quality
                        </label>
                        <span className="font-mono text-[var(--text)] font-bold">
                          {quality}%
                        </span>
                      </div>
                      <input
                        id="quality-slider"
                        type="range"
                        min={10}
                        max={100}
                        step={2}
                        value={quality}
                        onChange={(e) => setQuality(parseInt(e.target.value))}
                        className="w-full accent-[var(--accent)] cursor-pointer"
                      />
                      <div className="flex justify-between text-xs text-[var(--text-3)] font-mono mt-1">
                        <span>Smallest (10%)</span>
                        <span>Balanced (80%)</span>
                        <span>Max (100%)</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Column: Visual Preview & Live Output Stats */}
            <div className="lg:col-span-7 space-y-6 min-w-0">
              {/* Comparison Stat Cards */}
              <div
                className="p-5 sm:p-6 rounded-[18px] bg-[var(--surface)] border-[1.5px] border-[var(--border)]"
                style={{ boxShadow: "5px 5px 0 var(--shadow-hard)" }}
              >
                <h2 className="text-sm font-bold text-[var(--text)] mb-4 flex items-center justify-between m-0">
                  <span>Optimization Analysis</span>
                  {processing && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-2)] font-mono">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      <span>Processing...</span>
                    </span>
                  )}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-4">
                  {/* Card 1: Original Size */}
                  <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)]">
                    <span className="text-xs text-[var(--text-3)] font-mono font-semibold uppercase">
                      Original Size
                    </span>
                    <div className="text-base font-bold text-[var(--text)] mt-1 font-mono">
                      {originalSize > 0 ? formatBytes(originalSize) : "—"}
                    </div>
                    <div className="text-xs text-[var(--text-2)] mt-0.5 font-mono">
                      {originalWidth > 0
                        ? `${originalWidth} × ${originalHeight} px`
                        : "No file"}
                    </div>
                  </div>

                  {/* Card 2: Compressed Size */}
                  <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)]">
                    <span className="text-xs text-[var(--text-3)] font-mono font-semibold uppercase">
                      Optimized Size
                    </span>
                    <div className="text-base font-bold text-[var(--text)] mt-1 font-mono">
                      {processedSize > 0 ? formatBytes(processedSize) : "—"}
                    </div>
                    <div className="text-xs text-[var(--text-2)] mt-0.5 font-mono">
                      {targetWidth > 0
                        ? `${targetWidth} × ${targetHeight} px`
                        : "—"}
                    </div>
                  </div>

                  {/* Card 3: Reduction Savings */}
                  <div className="p-4 rounded-xl bg-[var(--success-soft)] border border-[var(--border-soft)]">
                    <span className="text-xs text-[var(--success)] font-mono font-semibold uppercase">
                      Total Reduction
                    </span>
                    <div className="text-base font-bold text-[var(--success)] mt-1 font-mono">
                      {percentSaved > 0 ? `-${percentSaved}%` : "Ready"}
                    </div>
                    <div className="text-xs text-[var(--text-2)] mt-0.5 font-mono">
                      {percentSaved > 0
                        ? `Saved ${formatBytes(originalSize - processedSize)}`
                        : "Select options"}
                    </div>
                  </div>
                </div>

                {/* Download Action Button */}
                <div className="mt-5 pt-5 border-t border-[var(--border-soft)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                  <div className="text-xs text-[var(--text-2)]">
                    Format:{" "}
                    <span className="text-[var(--text)] font-mono uppercase font-bold">
                      {outputFormat.replace("image/", "")}
                    </span>{" "}
                    · Resized to{" "}
                    <span className="text-[var(--text)] font-mono font-bold">
                      {targetWidth}×{targetHeight}px
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownload}
                    disabled={
                      !processedUrl || processing || !!error || !outputIsCurrent
                    }
                    className="editorial-btn-primary inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold cursor-pointer"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download Optimized Image</span>
                  </button>
                </div>
              </div>

              {/* Visual Image Preview */}
              <div
                className="p-5 sm:p-6 rounded-[18px] bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-4"
                style={{ boxShadow: "5px 5px 0 var(--shadow-hard)" }}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-2)] flex items-center gap-2 m-0">
                    <Eye className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>Real-Time Visual Render</span>
                  </h3>
                  {processedUrl && (
                    <span className="text-xs text-[var(--success)] font-mono font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Compressed &amp; Resized</span>
                    </span>
                  )}
                </div>

                <div className="relative min-h-[340px] rounded-2xl bg-[var(--surface-2)] border border-[var(--border-soft)] flex items-center justify-center p-4 overflow-hidden">
                  {processedUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={processedUrl}
                      alt="Optimized preview"
                      className="max-h-[460px] max-w-full object-contain rounded-lg border border-[var(--border)]"
                    />
                  ) : previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewUrl}
                      alt="Original preview"
                      className="max-h-[460px] max-w-full object-contain rounded-lg opacity-75"
                    />
                  ) : (
                    <div className="w-full">
                      <EmptyState
                        icon={<ImageIcon className="w-6 h-6" />}
                        badge="Visual Studio Canvas"
                        title="No Image Loaded Yet"
                        description="Upload or drop any JPG, PNG, or WEBP photo on the left to activate live dimensions, scaling, and instant compression."
                      />
                    </div>
                  )}
                </div>
              </div>

              <PrivacyNote
                runsInBrowser={true}
                customText="Image processing occurs 100% locally via the HTML5 Canvas API on your device. Photos and graphics are never sent to external servers."
              />

              {/* Preserved Continue-Your-Task Links */}
              <div className="p-4 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-2)]">
                  Continue your task
                </span>
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
                  <Link
                    href="/tools/exam-photo-resizer"
                    className="theme-link inline-flex items-center gap-1"
                  >
                    <span>Prepare a photo for an application size limit</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/tools/pdf-suite?tab=images-to-pdf"
                    className="theme-link inline-flex items-center gap-1"
                  >
                    <span>Combine images into a PDF</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Hidden processing canvas */}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      }
      whyUseTitle="Resize a photo without guessing the result"
      whyUseIntro="A 2400 × 1600 photo scaled to 50% becomes 1200 × 800 pixels. This changes dimensions, not file size by a fixed percentage. Try quality 80, inspect the result, then lower it if needed."
      whyUseFeatures={[
        {
          title: "1. Choose a Supported Image",
          description:
            "Choose a JPG, PNG, WebP, GIF or SVG file up to 20 MB. Images must fit within 8192 pixels per side and 24 megapixels total.",
        },
        {
          title: "2. Lock Aspect Ratio & Pick Format",
          description:
            "Keep the aspect ratio locked, then enter a width or choose a scale. Choose WebP or JPEG for adjustable quality; PNG preserves transparency but ignores the quality slider.",
        },
        {
          title: "3. Compare Preview & Output Size",
          description:
            "Compare the preview and output size. Download only when the result is ready. A smaller image is not guaranteed for every source.",
        },
      ]}
      idealWorkflowsTitle="Example, Privacy & Limitations"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: "Try This Scaling Example",
          description:
            "A 2400 × 1600 photo scaled to 50% becomes 1200 × 800 pixels. This changes dimensions, not file size by a fixed percentage. Try quality 80, inspect the result, then lower it if needed.",
        },
        {
          title: "Browser-Only Processing",
          description:
            "Processing happens in your browser via the Canvas API. Very large images can still exceed your device's available memory, and this tool does not promise an exact KB target.",
        },
        {
          title: "Format & Transparency Limits",
          description:
            "GIF animation and SVG vector data are not preserved in the raster output. JPEG fills transparent areas with white, whereas PNG and WebP preserve alpha transparency.",
        },
      ]}
      faqs={[
        {
          question: "How does quality affect WebP, JPG, and PNG file sizes?",
          answer:
            "WebP and JPEG support lossy quality adjustment from 10% to 100%, letting you trade subtle detail for much smaller file sizes. PNG is lossless and preserves transparency, so it ignores the quality slider.",
        },
        {
          question: "Are my images uploaded to a server when resizing?",
          answer:
            "No. All decoding, Canvas resizing, and re-encoding happen strictly inside your browser with zero server uploads.",
        },
        {
          question: "What happens if I convert a transparent PNG or SVG to JPG?",
          answer:
            "JPEG does not support alpha transparency, so transparent pixels are automatically filled with solid white during encoding. Choose WebP or PNG to retain transparency.",
        },
      ]}
      relatedToolIds={["exam-photo-resizer", "file-converter", "pdf-suite"]}
    />
  );
}
