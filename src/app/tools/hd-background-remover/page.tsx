"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, Upload, Download, RefreshCw, Image as ImageIcon,
  CheckCircle2, AlertCircle, Sparkles, Wand2, Lock, Loader2, Scissors, Palette, Cpu,
} from "lucide-react";
import confetti from "canvas-confetti";
import AdSlot from "@/components/AdSlot";
import EmptyState from "@/components/EmptyState";

// Apache-2.0 general-purpose salient-object segmentation model. Unlike MODNet,
// ISNet is trained for people, products, animals, and complex real-world scenes.
const MODEL_ID = "Ko033/isnet-general-use-onnx";

// Minimal shapes for the Transformers.js objects we touch, so we stay off `any`.
type MiniTensor = {
  mul: (n: number) => MiniTensor;
  to: (dtype: string) => MiniTensor;
};
type RawImageLike = {
  width: number;
  height: number;
  channels: number;
  data: Uint8Array | Uint8ClampedArray;
  toCanvas: () => CanvasImageSource;
  resize: (w: number, h: number) => Promise<RawImageLike>;
};
type SegModel = (inputs: Record<string, unknown>) => Promise<Record<string, unknown>>;
type ProcSize = { width?: number; height?: number; shortest_edge?: number };
type SegProcessor = ((image: unknown) => Promise<Record<string, unknown>>) & {
  size?: ProcSize;
  image_processor?: { size?: ProcSize };
  feature_extractor?: { size?: ProcSize };
};
type RawImageStatic = {
  fromURL: (url: string) => Promise<RawImageLike>;
  fromTensor: (t: MiniTensor) => RawImageLike;
};
type Device = "webgpu" | "wasm";
type Loaded = { model: SegModel; processor: SegProcessor; RawImage: RawImageStatic; device: Device };

// Cache the loaded model + processor per device so the AI weights download only
// once — and so a WebGPU→WASM fallback can reuse an already-built session.
const modelCache: Partial<Record<Device, Promise<Loaded>>> = {};

const REQUIRED_STORAGE_BUFFERS = 4;

const pickDevice = async (): Promise<Device> => {
  if (typeof navigator === "undefined") return "wasm";
  const gpu = (navigator as unknown as {
    gpu?: { requestAdapter: () => Promise<{ limits?: { maxStorageBuffersPerShaderStage?: number } } | null> };
  }).gpu;
  if (!gpu) return "wasm";
  try {
    const adapter = await gpu.requestAdapter();
    const max = adapter?.limits?.maxStorageBuffersPerShaderStage ?? 0;
    return max >= REQUIRED_STORAGE_BUFFERS ? "webgpu" : "wasm";
  } catch {
    return "wasm";
  }
};

const NATIVE_SIZE = 1024;

// Sizes to attempt, largest (best quality) first. On WASM we start smaller and
// scale by the device's reported RAM, then fall back further if ORT still OOMs.
// Keep inference predictably small on memory-constrained browsers.
const workingSizes = (_device: Device): number[] => [NATIVE_SIZE];

// Point the (ViT-style) image processor at an N×N square. The property lives in
// slightly different places across processor shapes, so set wherever it exists.
const applyProcessorSize = (processor: SegProcessor, n: number) => {
  const size: ProcSize = { width: n, height: n };
  if (processor.size) processor.size = size;
  if (processor.image_processor?.size) processor.image_processor.size = size;
  if (processor.feature_extractor?.size) processor.feature_extractor.size = size;
};

// A shape/dimension mismatch means the ONNX graph has fixed spatial axes and
// won't accept a resized input — distinct from an out-of-memory failure.
const isShapeError = (e: unknown): boolean => {
  const m = (e instanceof Error ? e.message : String(e)).toLowerCase();
  return (
    m.includes("invalid_argument") ||
    m.includes("got invalid dimensions") ||
    m.includes("dimension") ||
    m.includes("shape") ||
    m.includes("index out of range")
  );
};

// Playful status lines shown while the model is thinking.
const TOOLING_LINES = [
  "Warming up the AI engine…",
  "Reading every pixel…",
  "Finding your subject…",
  "Tracing the fine edges…",
  "Snipping the background away…",
  "Polishing the cutout…",
];

type Status = "idle" | "loading" | "processing" | "done" | "error";

const BG_OPTIONS = [
  { id: "transparent", label: "Transparent", swatch: "checker" },
  { id: "white", label: "White", swatch: "#ffffff" },
  { id: "black", label: "Black", swatch: "#0f1115" },
  { id: "custom", label: "Custom", swatch: "custom" },
];

const CHECKER_STYLE: React.CSSProperties = {
  backgroundImage:
    "linear-gradient(45deg,#3a3a3a 25%,transparent 25%),linear-gradient(-45deg,#3a3a3a 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#3a3a3a 75%),linear-gradient(-45deg,transparent 75%,#3a3a3a 75%)",
  backgroundSize: "22px 22px",
  backgroundPosition: "0 0,0 11px,11px -11px,-11px 0",
  backgroundColor: "#242424",
};

export default function HdBackgroundRemoverPage() {
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [toolingIndex, setToolingIndex] = useState(0);

  const [outputFormat, setOutputFormat] = useState<"png" | "webp" | "jpg">("png");
  const [bgChoice, setBgChoice] = useState("transparent");
  const [customColor, setCustomColor] = useState("#2563eb");
  const [quality, setQuality] = useState(92);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadImageFile = useCallback((file: File) => {
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file (JPG, PNG, or WebP).");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setError("Image is larger than 20 MB. Please choose a smaller file.");
      return;
    }
    setFileName(file.name);
    setResultUrl(null);
    setStatus("idle");
    setProgress(0);
    const reader = new FileReader();
    reader.onload = (e) => setOriginalUrl(e.target?.result as string);
    reader.readAsDataURL(file);
  }, []);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) loadImageFile(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) loadImageFile(f);
  };
  const onProgress = (p: { status?: string; progress?: number }) => {
    if (p.status === "progress" && typeof p.progress === "number") {
      setProgress(Math.min(100, Math.round(p.progress)));
    }
  };

  // Build (and cache) the model + processor for a specific backend.
  // WebGPU uses fp16 (~115 MB, fast); WASM uses fp32 (~224 MB, universal).
  const buildModel = (device: Device): Promise<Loaded> => {
    if (!modelCache[device]) {
      modelCache[device] = (async () => {
        const TJS = await import("@huggingface/transformers");
        // Always fetch weights from the Hugging Face Hub (no local /models route).
        TJS.env.allowLocalModels = false;
        const dtype = device === "webgpu" ? "fp16" : "q8";
        const model = (await TJS.AutoModel.from_pretrained(MODEL_ID, {
          device,
          dtype,
          progress_callback: onProgress,
        })) as unknown as SegModel;
        const processor = (await TJS.AutoProcessor.from_pretrained(
          MODEL_ID
        )) as unknown as SegProcessor;
        return {
          model,
          processor,
          RawImage: TJS.RawImage as unknown as RawImageStatic,
          device,
        };
      })();
      // Let a failed load be retried on the next attempt.
      modelCache[device]!.catch(() => {
        modelCache[device] = undefined;
      });
    }
    return modelCache[device]!;
  };

  // Run the matting model at a given working resolution and return a
  // full-resolution alpha mask (upscaled back to the original dimensions).
  const runMatting = async (
    loaded: Loaded,
    image: RawImageLike,
    size: number
  ): Promise<RawImageLike> => {
    applyProcessorSize(loaded.processor, size);
    const processed = (await loaded.processor(image)) as Record<string, unknown>;
    const pixelValues = processed.pixel_values ?? Object.values(processed)[0];
    const out = (await loaded.model({ input_image: pixelValues })) as Record<
      string,
      unknown
    >;
    const outputImage = out.output_image ?? Object.values(out)[0];
    const batch = outputImage as unknown as MiniTensor[];
    if (!batch || !batch[0]) {
      throw new Error("The AI model returned an unexpected result.");
    }
    const mask = loaded.RawImage.fromTensor(batch[0].mul(255).to("uint8"));

    // ISNet follows rembg's per-image min/max normalization. A gentle
    // smoothstep afterwards suppresses low-confidence background haze while
    // preserving soft hair and edge pixels.
    const data = mask.data;
    let min = 255;
    let max = 0;
    for (let i = 0; i < data.length; i++) {
      min = Math.min(min, data[i]);
      max = Math.max(max, data[i]);
    }
    const range = Math.max(1, max - min);
    for (let i = 0; i < data.length; i++) {
      const normalized = (data[i] - min) / range;
      const t = Math.max(0, Math.min(1, (normalized - 0.06) / 0.88));
      data[i] = Math.round((t * t * (3 - 2 * t)) * 255);
    }

    return mask.resize(image.width, image.height);
  };

  // Load a model and produce the mask, degrading gracefully:
  //   WebGPU build fails      → rebuild on WASM
  //   WebGPU inference fails   → rebuild on WASM
  //   WASM out-of-memory       → retry at a smaller working resolution
  //   fixed-axis shape error   → jump straight to the model's native size
  const matteWithFallback = async (
    url: string
  ): Promise<{ image: RawImageLike; mask: RawImageLike }> => {
    const device = await pickDevice();
    let loaded: Loaded;
    try {
      loaded = await buildModel(device);
    } catch (loadErr) {
      if (device === "webgpu") loaded = await buildModel("wasm");
      else throw loadErr;
    }

    const image = await loaded.RawImage.fromURL(url);

    setStatus("processing");
    // Let the browser paint the overlay before a (possibly long, main-thread)
    // WASM inference; the loader's transform/opacity animations then keep
    // running on the compositor even while the CPU is busy.
    await new Promise((r) => setTimeout(r, 60));

    const sizes = workingSizes(loaded.device);
    let lastErr: unknown;
    for (let i = 0; i < sizes.length; i++) {
      try {
        return { image, mask: await runMatting(loaded, image, sizes[i]) };
      } catch (err) {
        lastErr = err;
        // A WebGPU device limit hit at inference time → switch to WASM and
        // restart the size ladder there.
        if (loaded.device === "webgpu") {
          setStatus("loading");
          setProgress(0);
          loaded = await buildModel("wasm");
          setStatus("processing");
          await new Promise((r) => setTimeout(r, 60));
          return { image, mask: await matteOnWasm(loaded, image) };
        }
        // Fixed spatial axes: resizing won't help, so try the native size once.
        if (isShapeError(err) && sizes[i] !== NATIVE_SIZE) {
          try {
            return { image, mask: await runMatting(loaded, image, NATIVE_SIZE) };
          } catch (nativeErr) {
            lastErr = nativeErr;
            break;
          }
        }
        // Otherwise assume memory pressure and drop to the next smaller size.
      }
    }
    throw lastErr ?? new Error("Background removal failed.");
  };

  // Run the WASM size ladder (used after a WebGPU→WASM inference fallback).
  const matteOnWasm = async (
    loaded: Loaded,
    image: RawImageLike
  ): Promise<RawImageLike> => {
    const sizes = workingSizes("wasm");
    let lastErr: unknown;
    for (const size of sizes) {
      try {
        return await runMatting(loaded, image, size);
      } catch (err) {
        lastErr = err;
        if (isShapeError(err) && size !== NATIVE_SIZE) {
          try {
            return await runMatting(loaded, image, NATIVE_SIZE);
          } catch (nativeErr) {
            lastErr = nativeErr;
            break;
          }
        }
      }
    }
    throw lastErr ?? new Error("Background removal failed.");
  };

  const removeBackground = async () => {
    if (!originalUrl) return;
    setError(null);
    setResultUrl(null);
    setProgress(0);
    setStatus("loading");
    try {
      const { image, mask } = await matteWithFallback(originalUrl);

      const w = image.width;
      const h = image.height;

      // Apply the mask as the alpha channel of the original image.
      const subject = document.createElement("canvas");
      subject.width = w;
      subject.height = h;
      const sctx = subject.getContext("2d");
      if (!sctx) throw new Error("Canvas is not supported in this browser.");
      sctx.drawImage(image.toCanvas(), 0, 0);
      const frame = sctx.getImageData(0, 0, w, h);
      const md = mask.data;
      const ch = mask.channels || 1;
      for (let i = 0; i < w * h; i++) {
        frame.data[i * 4 + 3] = md[i * ch];
      }
      sctx.putImageData(frame, 0, 0);

      // Composite the cutout onto the chosen background (or transparency).
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas is not supported in this browser.");

      // JPG has no alpha channel, so a transparent selection is flattened onto
      // white to avoid a black box.
      const solid =
        bgChoice === "custom"
          ? customColor
          : BG_OPTIONS.find((o) => o.id === bgChoice)?.swatch;
      const fill = solid && solid !== "checker" && solid !== "custom" ? solid : "";
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fillRect(0, 0, w, h);
      } else if (outputFormat === "jpg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(subject, 0, 0);

      const mime =
        outputFormat === "png"
          ? "image/png"
          : outputFormat === "webp"
          ? "image/webp"
          : "image/jpeg";
      const dataUrl = canvas.toDataURL(
        mime,
        outputFormat === "png" ? undefined : quality / 100
      );
      setResultUrl(dataUrl);
      setStatus("done");
      confetti({ particleCount: 70, spread: 72, origin: { y: 0.6 } });
    } catch (err) {
      console.error(err);
      const raw = err instanceof Error && err.message ? err.message : "";
      const lower = raw.toLowerCase();
      const outOfMemory =
        lower.includes("bad_alloc") ||
        lower.includes("out of memory") ||
        lower.includes("oom") ||
        lower.includes("allocation");
      setError(
        outOfMemory
          ? "Your device ran out of memory for this image. Try a smaller image, or close some other browser tabs and try again."
          : raw ||
              "Something went wrong while removing the background. Please try again."
      );
      setStatus("error");
    }
  };

  const download = () => {
    if (!resultUrl) return;
    const base = fileName ? fileName.replace(/\.[^/.]+$/, "") : "image";
    const link = document.createElement("a");
    link.href = resultUrl;
    link.download = `${base}-no-bg.${outputFormat}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const reset = () => {
    setOriginalUrl(null);
    setResultUrl(null);
    setFileName("");
    setStatus("idle");
    setProgress(0);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Cycle the playful "tooling" status lines while the model works.
  useEffect(() => {
    if (status !== "loading" && status !== "processing") return;
    const id = setInterval(() => {
      setToolingIndex((i) => (i + 1) % TOOLING_LINES.length);
    }, 1600);
    return () => clearInterval(id);
  }, [status]);

  const busy = status === "loading" || status === "processing";
  return (
    <div className="tool-screen background-remover-page">
      <style>{`
        .to-scan{animation:toScan 2.1s ease-in-out infinite}
        @keyframes toScan{0%{transform:translateY(-100%)}100%{transform:translateY(900%)}}
        .to-float{animation:toFloat 2.6s ease-in-out infinite}
        @keyframes toFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
        .to-wiggle{animation:toWiggle 1.1s ease-in-out infinite;transform-origin:50% 55%}
        @keyframes toWiggle{0%,100%{transform:rotate(-16deg)}50%{transform:rotate(16deg)}}
        .to-ring{animation:toRing 1.8s ease-out infinite}
        @keyframes toRing{0%{transform:scale(1);opacity:.7}70%{transform:scale(1.7);opacity:0}100%{opacity:0}}
        .to-dot{width:5px;height:5px;border-radius:9999px;background:#38bdf8;display:inline-block;animation:toDot 1.2s ease-in-out infinite}
        @keyframes toDot{0%,80%,100%{transform:scale(.5);opacity:.4}40%{transform:scale(1);opacity:1}}
        .to-bar{animation:toBar 1.15s ease-in-out infinite}
        @keyframes toBar{0%{transform:translateX(-100%)}100%{transform:translateX(400%)}}
        .to-shimmer-text{background:linear-gradient(90deg,#e5e7eb,#38bdf8,#e5e7eb,#38bdf8,#e5e7eb);background-size:200% auto;-webkit-background-clip:text;background-clip:text;color:transparent;animation:toShimmer 3s linear infinite}
        @keyframes toShimmer{0%{background-position:200% center}100%{background-position:-200% center}}
        @keyframes to-orbit{from{transform:rotate(0) translateX(30px) rotate(0)}to{transform:rotate(360deg) translateX(30px) rotate(-360deg)}}
        @media (prefers-reduced-motion: reduce){
          .to-scan,.to-float,.to-wiggle,.to-ring,.to-dot,.to-bar,.to-shimmer-text{animation:none}
        }
      `}</style>
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link
          href="/"
          className="hover:text-white transition-colors flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">HD Background Remover</span>
      </div>

      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.04] text-zinc-300 text-xs font-medium mb-3 border border-white/10">
          <Cpu className="w-3.5 h-3.5 text-zinc-400" />
          <span>Runs 100% in your browser · No uploads</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          HD Background Remover
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl leading-relaxed">
          Cut out the background from any photo in one click using an AI matting
          model that runs entirely on your device. Great for product shots,
          portraits, logos, and social media. Your image never leaves your
          browser.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT — controls */}
        <div className="lg:col-span-5 space-y-6">
          {/* Upload */}
          <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-4">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-white/10 text-[11px] text-zinc-300">
                1
              </span>
              Choose an image
            </h2>
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-10 text-center cursor-pointer transition-colors ${
                dragOver
                  ? "border-white/40 bg-white/[0.04]"
                  : "border-white/15 hover:border-white/30 hover:bg-white/[0.02]"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleInput}
                className="hidden"
              />
              <Upload className="w-6 h-6 text-zinc-400" />
              <span className="text-sm text-zinc-200 font-medium">
                {fileName || "Drop an image or click to browse"}
              </span>
              <span className="text-xs text-zinc-500">
                JPG, PNG, or WebP · up to 20 MB
              </span>
            </label>
          </div>
          {/* Options */}
          {originalUrl && (
            <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-5">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-white/10 text-[11px] text-zinc-300">
                  2
                </span>
                Output options
              </h2>

              {/* Background */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5" /> Background
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {BG_OPTIONS.map((o) => {
                    const active = bgChoice === o.id;
                    return (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => setBgChoice(o.id)}
                        className={`flex flex-col items-center gap-1.5 rounded-lg border px-2 py-2 transition-colors ${
                          active
                            ? "border-white/40 bg-white/[0.06]"
                            : "border-white/10 hover:border-white/25"
                        }`}
                      >
                        <span
                          className="w-6 h-6 rounded-md border border-white/15"
                          style={
                            o.swatch === "checker"
                              ? CHECKER_STYLE
                              : o.swatch === "custom"
                              ? { background: customColor }
                              : { background: o.swatch }
                          }
                        />
                        <span className="text-[10px] text-zinc-300">{o.label}</span>
                      </button>
                    );
                  })}
                </div>
                {bgChoice === "custom" && (
                  <input
                    type="color"
                    value={customColor}
                    onChange={(e) => setCustomColor(e.target.value)}
                    className="mt-1 h-9 w-full cursor-pointer rounded-lg border border-white/10 bg-transparent"
                  />
                )}
              </div>

              {/* Format */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400">
                  Download format
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["png", "webp", "jpg"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setOutputFormat(f)}
                      className={`rounded-lg border px-3 py-2 text-xs font-medium uppercase transition-colors ${
                        outputFormat === f
                          ? "border-white/40 bg-white/[0.06] text-white"
                          : "border-white/10 text-zinc-400 hover:border-white/25"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-zinc-500">
                  {outputFormat === "png"
                    ? "PNG keeps a transparent background."
                    : outputFormat === "webp"
                    ? "WebP keeps transparency at a smaller size."
                    : "JPG has no transparency — a solid background is added."}
                </p>
              </div>

              {/* Quality */}
              {outputFormat !== "png" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-zinc-400">
                      Quality
                    </label>
                    <span className="text-xs text-zinc-300">{quality}%</span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={100}
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="w-full accent-white"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={removeBackground}
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-black transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {status === "loading" ? "Loading model…" : "Removing…"}
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    {resultUrl ? "Remove again" : "Remove background"}
                  </>
                )}
              </button>
            </div>
          )}

        </div>
        {/* RIGHT — preview */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <Scissors className="w-4 h-4 text-zinc-400" />
                {resultUrl ? "Result" : "Preview"}
              </h2>
              {resultUrl && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-300 hover:border-white/25 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Reset
                  </button>
                  <button
                    type="button"
                    onClick={download}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-black hover:opacity-90 transition-opacity"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </button>
                </div>
              )}
            </div>

            <div
              className="background-remover-preview relative rounded-xl overflow-hidden border border-white/10 min-h-[320px] flex items-center justify-center"
              style={resultUrl ? CHECKER_STYLE : { background: "#0d0d0d" }}
            >
              {resultUrl ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resultUrl}
                    alt="Image with background removed"
                    className="max-h-[520px] w-auto max-w-full object-contain"
                  />
                  <span className="background-remover-result-badge absolute top-3 left-3 inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium backdrop-blur">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" /> HD · Background removed
                  </span>
                </>
              ) : originalUrl ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={originalUrl}
                    alt="Original upload"
                    className={`max-h-[520px] w-auto max-w-full object-contain transition-opacity ${
                      busy ? "opacity-30" : "opacity-100"
                    }`}
                  />
                  {busy && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 overflow-hidden bg-[#07101c]/85 backdrop-blur-md">
                      {/* Sweeping scan beam across the image */}
                      <div
                        className="to-scan pointer-events-none absolute inset-x-0 top-0 h-24"
                        style={{
                          background:
                            "linear-gradient(to bottom, transparent, rgba(56,189,248,0.35), transparent)",
                        }}
                      />
                      {/* Animated tool badge with pulsing rings + orbiting spark */}
                      <div className="to-float relative flex items-center justify-center">
                        <span className="to-ring absolute h-16 w-16 rounded-2xl border border-sky-400/50" />
                        <span
                          className="to-ring absolute h-16 w-16 rounded-2xl border border-sky-400/50"
                          style={{ animationDelay: "0.9s" }}
                        />
                        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-lg">
                          <Scissors className="to-wiggle h-7 w-7 text-white" />
                        </div>
                        <Sparkles
                          className="absolute h-4 w-4 text-sky-300"
                          style={{ animation: "to-orbit 3s linear infinite" }}
                        />
                      </div>
                      {/* Branded heading */}
                      <div className="px-4 text-center">
                        <div className="flex items-center justify-center">
                          <span className="to-shimmer-text text-lg font-bold tracking-tight">
                            ToolOut is tooling
                          </span>
                          <span className="ml-1 inline-flex gap-1 pb-1">
                            <i className="to-dot" />
                            <i className="to-dot" style={{ animationDelay: "0.2s" }} />
                            <i className="to-dot" style={{ animationDelay: "0.4s" }} />
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-zinc-300">
                          {TOOLING_LINES[toolingIndex]}
                        </p>
                      </div>
                      {/* Progress: real % while downloading, indeterminate while processing */}
                      <div className="w-52">
                        {status === "loading" ? (
                          <>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500 transition-all"
                                style={{ width: `${Math.max(6, progress)}%` }}
                              />
                            </div>
                            <p className="mt-1.5 text-center text-[11px] text-zinc-400">
                              {progress > 0
                                ? `Downloading AI model — ${progress}%`
                                : "Fetching AI model…"}{" "}
                              · one-time
                            </p>
                          </>
                        ) : (
                          <>
                            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                              <div className="to-bar absolute inset-y-0 left-0 w-1/3 rounded-full bg-gradient-to-r from-sky-400 to-blue-500" />
                            </div>
                            <p className="mt-1.5 text-center text-[11px] text-zinc-400">
                              Working on your image…
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <EmptyState
                  icon={ImageIcon}
                  title="No image yet"
                  description="Upload a photo on the left to remove its background."
                />
              )}
            </div>

            {status === "error" && error && (
              <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm text-red-300">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {status === "done" && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-sm text-emerald-300">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>Background removed. Download your image or tweak the options.</span>
              </div>
            )}
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-xs text-zinc-400">
            <Lock className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-zinc-500" />
            <span>
              Fully private: the AI model runs in your browser, so your photo is
              never uploaded to a server. The model downloads once and is then
              cached for instant reuse.
            </span>
          </div>
        </div>

      </div>
      <div className="mt-10">
        <AdSlot format="horizontal" />
      </div>

      {/* How it works / best for / tips */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            icon: Cpu,
            title: "How it works",
            body: "A general-purpose segmentation model (ISNet) runs right on your device to separate people, products, animals, and other subjects from the background — no server, no queue, no watermark.",
          },
          {
            icon: Sparkles,
            title: "Best for",
            body: "Product photos, e-commerce listings, portraits and profile pictures, ID photos, logos, and busy real-world scenes — not just clean studio shots.",
          },
          {
            icon: Wand2,
            title: "Tips for sharp cutouts",
            body: "A higher-resolution photo gives crisper edges. Choose PNG or WebP to keep transparency, or pick a solid colour for a clean studio look.",
          },
        ].map((c) => (
          <div
            key={c.title}
            className="p-5 rounded-2xl bg-[#0a0a0a] border border-white/10"
          >
            <c.icon className="w-5 h-5 text-zinc-400 mb-3" />
            <h3 className="text-sm font-semibold text-white mb-1.5">{c.title}</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">{c.body}</p>
          </div>
        ))}
      </div>

      {/* Related tools */}
      <div className="mt-10">
        <h2 className="text-sm font-semibold text-white mb-4">Related tools</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              href: "/tools/image-resizer",
              title: "Image Compressor",
              desc: "Resize and compress images locally.",
            },
            {
              href: "/tools/passport-photo-maker",
              title: "Passport Photo Grid",
              desc: "Print-ready passport photo sheets.",
            },
            {
              href: "/tools/exam-photo-resizer",
              title: "Exam Photo Resizer",
              desc: "Photo & signature to exact KB size.",
            },
          ].map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="group p-4 rounded-xl bg-[#0a0a0a] border border-white/10 hover:border-white/25 transition-colors"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-white">{t.title}</span>
                <ArrowRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white transition-colors" />
              </div>
              <span className="text-xs text-zinc-400">{t.desc}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
