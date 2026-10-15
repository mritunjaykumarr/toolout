"use client";

import { useState, useRef, useEffect, useId } from "react";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, Upload, Download, RefreshCw, Image as ImageIcon,
  Minimize2, Maximize2, Sliders, CheckCircle2, AlertCircle,
  Sparkles, Lock, Unlock, Zap, Eye, RotateCw, Trash2, Check
} from "lucide-react";
import confetti from "canvas-confetti";
import AdSlot from "@/components/AdSlot";
import EmptyState from "@/components/EmptyState";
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

  // Resize Controls
  const [targetWidth, setTargetWidth] = useState<number>(0);
  const [targetHeight, setTargetHeight] = useState<number>(0);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [resizePercent, setResizePercent] = useState<number>(100);

  // Compression Controls
  const [quality, setQuality] = useState<number>(80);
  const [outputFormat, setOutputFormat] = useState<"image/jpeg" | "image/png" | "image/webp">("image/webp");

  // Output Result State
  const [processedBlob, setProcessedBlob] = useState<Blob | null>(null);
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);
  const [processedKey, setProcessedKey] = useState("");
  const outputIsCurrent = processedKey === `${targetWidth}:${targetHeight}:${quality}:${outputFormat}`;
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
    if (!opened.current) { trackToolEvent("tool_opened", "image-resizer"); opened.current = true; }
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
    setFile(null); setPreviewUrl(null); setProcessedUrl(null); setProcessedBlob(null);
    setProcessedSize(0); setOriginalSize(0); setProcessing(false);
    const validationError = imageFileError(selectedFile);
    setError(validationError);
    if (validationError) { trackToolEvent("tool_processing_failed", "image-resizer"); return; }
    trackToolEvent("file_upload_started", "image-resizer");
    const objectUrl = URL.createObjectURL(selectedFile);
    inputUrl.current = objectUrl;
    const img = new Image();
    img.onerror = () => {
      if (job !== generation.current) return;
      URL.revokeObjectURL(objectUrl); inputUrl.current = null;
      setError("This image could not be decoded. Try another JPG, PNG or WebP file.");
      trackToolEvent("tool_processing_failed", "image-resizer");
    };
    img.onload = () => {
      if (job !== generation.current) return;
      const dimensionError = imageDimensionsError(img.naturalWidth, img.naturalHeight);
      if (dimensionError) {
        URL.revokeObjectURL(objectUrl); inputUrl.current = null;
        setError(dimensionError); trackToolEvent("tool_processing_failed", "image-resizer"); return;
      }
      imageElementRef.current = img;
      setFile(selectedFile); setOriginalSize(selectedFile.size); setPreviewUrl(objectUrl);
      setOriginalWidth(img.naturalWidth); setOriginalHeight(img.naturalHeight);
      setTargetWidth(img.naturalWidth); setTargetHeight(img.naturalHeight); setResizePercent(100);
      processImage(img, img.naturalWidth, img.naturalHeight, quality, outputFormat);
    };
    img.src = objectUrl;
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
    if (dimensionError) { setError(dimensionError); setProcessedUrl(null); setProcessedBlob(null); setProcessing(false); return; }
    setProcessing(true);
    setError(null);

    try {
      const canvas = canvasRef.current || document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;

      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not obtain Canvas 2D context");

      // High-quality bicubic smoothing
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.clearRect(0, 0, w, h);

      // If output format is JPEG and image has transparency, draw white background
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
            setProcessedUrl(null); setProcessedBlob(null);
            trackToolEvent("tool_processing_failed", "image-resizer");
            setProcessing(false);
            return;
          }
          if (outputUrl.current) URL.revokeObjectURL(outputUrl.current);
          const newUrl = URL.createObjectURL(blob);
          outputUrl.current = newUrl;
          if (!completed.current) { trackToolEvent("tool_processing_completed", "image-resizer"); completed.current = true; }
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
      setProcessedUrl(null); setProcessedBlob(null);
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
  }, [targetWidth, targetHeight, quality, outputFormat]);

  const celebrate = () => {
    confetti({
      particleCount: 60,
      spread: 60,
      origin: { y: 0.6 }
    });
  };

  const handleDownload = () => {
    if (!processedUrl || !file || processing || error || !outputIsCurrent) return;
    const ext = outputFormat === "image/jpeg" ? "jpg" : outputFormat === "image/png" ? "png" : "webp";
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

  const percentSaved = originalSize > 0 && processedSize > 0
    ? Math.round(((originalSize - processedSize) / originalSize) * 100)
    : 0;

  return (
    <div className="tool-screen">
      
      {/* Breadcrumb Navigation */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">Image Compressor &amp; Resizer</span>
      </div>

      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.04] text-zinc-300 text-xs font-medium mb-3 border border-white/10">
          <Minimize2 className="w-3.5 h-3.5 text-zinc-400" />
          <span>Client-Side Multimedia Engine</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          Image Compressor &amp; Resizer
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl">
          Adjust image file size, resize to exact pixel dimensions, and convert to WebP, JPG, or PNG. 100% processed locally on your CPU with zero file uploads.
        </p>
      </div>

      {error && <p role="alert" className="mb-5 rounded-lg border border-red-400 p-4 text-red-600 dark:text-red-300">{error}</p>}
      {/* Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Adjustment Controls */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* File Upload Dropzone */}
          <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-4">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Upload className="w-4 h-4 text-zinc-400" />
              <span>1. Choose Source Image</span>
            </h2>

            <label className="border border-dashed border-white/20 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-white/40 hover:bg-white/[0.02] transition-colors">
              <ImageIcon className="w-8 h-8 text-zinc-400 mb-2" />
              <span className="text-xs font-medium text-zinc-200 mb-1">
                {file ? file.name : "Click to choose an image"}
              </span>
              <span className="text-[11px] text-zinc-500 font-mono">
                {file ? `${formatBytes(originalSize)} • ${originalWidth}×${originalHeight}px` : "JPG, PNG, WebP, GIF, SVG - up to 20 MB / 24 MP"}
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
            <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Maximize2 className="w-4 h-4 text-zinc-400" />
                  <span>2. Dimension Resizing</span>
                </h2>
                <button
                  onClick={() => setLockAspect(!lockAspect)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono border transition-colors ${
                    lockAspect
                      ? "bg-white/10 border-white/20 text-white"
                      : "bg-[#111111] border-white/10 text-zinc-500"
                  }`}
                  title={lockAspect ? "Aspect ratio locked" : "Aspect ratio unlocked"}
                >
                  {lockAspect ? <Lock className="w-3 h-3 text-emerald-400" /> : <Unlock className="w-3 h-3" />}
                  <span>{lockAspect ? "Locked Ratio" : "Free Scale"}</span>
                </button>
              </div>

              {/* Exact Width x Height Inputs */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Width (px)</label>
                  <input
                    type="number"
                    min={10}
                    max={10000}
                    value={targetWidth}
                    onChange={(e) => handleWidthChange(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Height (px)</label>
                  <input
                    type="number"
                    min={10}
                    max={10000}
                    value={targetHeight}
                    onChange={(e) => handleHeightChange(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30 font-mono"
                  />
                </div>
              </div>

              {/* Quick Percentage Shortcuts */}
              <div>
                <div className="text-xs text-zinc-400 mb-2 flex items-center justify-between">
                  <span>Quick Scale Percentage:</span>
                  <span className="font-mono text-white font-bold">{resizePercent}%</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[25, 50, 75, 100].map((pct) => (
                    <button
                      key={pct}
                      onClick={() => applyPercentScale(pct)}
                      className={`py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors ${
                        resizePercent === pct
                          ? "bg-white text-black border-white font-semibold"
                          : "bg-[#111111] border-white/10 text-zinc-400 hover:border-white/20 hover:text-white"
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              {/* Popular Social Media Presets */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-2">Social &amp; Web Dimension Presets</label>
                <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
                  {PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => applyPreset(p)}
                      className="p-2.5 rounded-xl bg-[#111111] border border-white/10 hover:border-white/30 text-left transition-colors group"
                    >
                      <div className="text-[11px] font-semibold text-zinc-200 group-hover:text-white line-clamp-1">{p.label}</div>
                      <div className="text-[10px] text-zinc-500 font-mono">{p.width} × {p.height} px</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Compression & Format Controls */}
          {file && (
            <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-5">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-zinc-400" />
                <span>3. Compression &amp; Format</span>
              </h2>

              {/* Format Selector */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-2">Output File Format</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "image/webp", label: "WEBP", desc: "Best compression" },
                    { id: "image/jpeg", label: "JPG", desc: "Universal photo" },
                    { id: "image/png", label: "PNG", desc: "Lossless / Alpha" },
                  ].map((fmt) => (
                    <button
                      key={fmt.id}
                      onClick={() => setOutputFormat(fmt.id as "image/webp" | "image/jpeg" | "image/png")}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        outputFormat === fmt.id
                          ? "bg-white text-black border-white font-semibold"
                          : "bg-[#111111] border-white/10 text-zinc-400 hover:border-white/20 hover:text-white"
                      }`}
                    >
                      <div className="text-xs font-bold">{fmt.label}</div>
                      <div className={`text-[10px] ${outputFormat === fmt.id ? "text-zinc-700" : "text-zinc-500"}`}>{fmt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quality Slider (hidden for PNG) */}
              {outputFormat !== "image/png" && (
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-zinc-400">Compression Quality:</span>
                    <span className="font-mono text-white font-bold">{quality}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    step={2}
                    value={quality}
                    onChange={(e) => setQuality(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-500 font-mono mt-1">
                    <span>Smallest File (10%)</span>
                    <span>Balanced (80%)</span>
                    <span>High Fidelity (100%)</span>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Right Column: Visual Preview & Live Output Stats */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Comparison Stat Cards */}
          <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10">
            <h2 className="text-sm font-semibold text-white mb-4 flex items-center justify-between">
              <span>Optimization Analysis</span>
              {processing && (
                <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  <span>Processing...</span>
                </span>
              )}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              {/* Card 1: Original Size */}
              <div className="p-4 rounded-xl bg-[#111111] border border-white/10">
                <span className="text-[11px] text-zinc-500 font-mono">ORIGINAL SIZE</span>
                <div className="text-base font-bold text-zinc-300 mt-1 font-mono">
                  {originalSize > 0 ? formatBytes(originalSize) : "—"}
                </div>
                <div className="text-[11px] text-zinc-500 mt-0.5">
                  {originalWidth > 0 ? `${originalWidth} × ${originalHeight} px` : "No file"}
                </div>
              </div>

              {/* Card 2: Compressed Size */}
              <div className="p-4 rounded-xl bg-[#111111] border border-white/10">
                <span className="text-[11px] text-zinc-500 font-mono">OPTIMIZED SIZE</span>
                <div className="text-base font-bold text-white mt-1 font-mono">
                  {processedSize > 0 ? formatBytes(processedSize) : "—"}
                </div>
                <div className="text-[11px] text-zinc-400 mt-0.5">
                  {targetWidth > 0 ? `${targetWidth} × ${targetHeight} px` : "—"}
                </div>
              </div>

              {/* Card 3: Reduction Savings */}
              <div className="p-4 rounded-xl bg-[#111111] border border-white/10">
                <span className="text-[11px] text-emerald-500 font-mono">TOTAL REDUCTION</span>
                <div className="text-base font-bold text-emerald-400 mt-1 font-mono">
                  {percentSaved > 0 ? `-${percentSaved}%` : "Ready"}
                </div>
                <div className="text-[11px] text-emerald-500/80 mt-0.5">
                  {percentSaved > 0 ? `Saved ${formatBytes(originalSize - processedSize)}` : "Select options"}
                </div>
              </div>

            </div>

            {/* Download Action Button */}
            <div className="mt-6 pt-5 border-t border-white/[0.08] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <div className="text-xs text-zinc-400">
                Format: <span className="text-white font-mono uppercase font-semibold">{outputFormat.replace("image/", "")}</span> • Resized to <span className="text-white font-mono font-semibold">{targetWidth}×{targetHeight}px</span>
              </div>
              <button
                onClick={handleDownload}
                disabled={!processedUrl || processing || !!error || !outputIsCurrent}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 disabled:opacity-40 disabled:hover:from-sky-400 text-slate-950 text-xs sm:text-sm font-bold shadow-lg shadow-sky-500/20 transition-all active:scale-[0.99] cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Optimized Image</span>
              </button>
            </div>
          </div>

          {/* Visual Image Preview */}
          <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
                <Eye className="w-3.5 h-3.5 text-zinc-300" />
                <span>Real-Time Visual Render</span>
              </h3>
              {processedUrl && (
                <span className="text-[11px] text-emerald-400 font-mono flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Compressed &amp; Resized</span>
                </span>
              )}
            </div>

            <div className="relative min-h-[360px] rounded-xl bg-[#111111] border border-white/10 flex items-center justify-center p-4 overflow-hidden">
              {processedUrl ? (
                <img
                  src={processedUrl}
                  alt="Optimized preview"
                  className="max-h-[480px] max-w-full object-contain rounded-lg shadow-md"
                />
              ) : previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Original preview"
                  className="max-h-[480px] max-w-full object-contain rounded-lg opacity-70"
                />
              ) : (
                <div className="py-12 px-4">
                  <EmptyState
                    icon={<ImageIcon className="w-6 h-6 text-sky-400" />}
                    badge="Visual Studio Canvas"
                    title="No Image Loaded Yet"
                    description="Upload or drop any JPG, PNG, or WEBP photo on the left to activate live dimensions, scaling, and instant compression."
                  />
                </div>
              )}
            </div>
          </div>

          {/* Privacy Guarantee Note */}
          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/05 text-[11px] text-zinc-500 leading-relaxed flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-zinc-400 shrink-0" />
            <span>Image processing occurs 100% locally via Canvas API on your client device. Photos and graphics are never sent to external servers.</span>
          </div>

        </div>

      </div>

      {/* AdSense Placement */}
      <AdSlot format="horizontal" />

      {/* Related Tools */}
      <div className="pt-8 border-t border-white/[0.08] space-y-4">
        <h2 className="text-lg font-bold text-white">Related Media &amp; Graphic Utilities</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            href="/tools/file-converter"
            className="p-4 rounded-xl bg-[#0a0a0c] border border-white/10 hover:border-white/30 transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="text-xs font-semibold text-white mb-1 group-hover:text-sky-300 transition-colors">
                Universal File Converter
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Transcode supported audio to WAV, JPG to PNG, and CSV to JSON with instant local processing.
              </p>
            </div>
            <div className="text-xs font-semibold text-sky-400 mt-3 inline-flex items-center gap-1">
              <span>Open Converter</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            href="/tools/pdf-suite?tab=images-to-pdf"
            className="p-4 rounded-xl bg-[#0a0a0c] border border-white/10 hover:border-white/30 transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="text-xs font-semibold text-white mb-1 group-hover:text-rose-300 transition-colors">
                Images to PDF Album
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Convert multiple JPG and PNG images into a clean multi-page PDF presentation.
              </p>
            </div>
            <div className="text-xs font-semibold text-rose-400 mt-3 inline-flex items-center gap-1">
              <span>Create PDF</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            href="/tools/og-preview"
            className="p-4 rounded-xl bg-[#0a0a0c] border border-white/10 hover:border-white/30 transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="text-xs font-semibold text-white mb-1 group-hover:text-emerald-300 transition-colors">
                OpenGraph Social Card Studio
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Preview how images and meta titles appear across Twitter, Discord, and Google.
              </p>
            </div>
            <div className="text-xs font-semibold text-emerald-400 mt-3 inline-flex items-center gap-1">
              <span>Preview Card</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </div>

      {/* Hidden processing canvas */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
