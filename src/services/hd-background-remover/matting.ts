// Verbatim ISNet matting pipeline, extracted from the original single-file tool.
// The model, device selection, size ladder, and mask post-processing (min/max
// normalize + smoothstep) are unchanged so the cutout is byte-for-byte
// identical. Inference stays fully client-side — the privacy claim is
// load-bearing, so nothing here touches the network except the HF model CDN.

import {
  MODEL_ID,
  NATIVE_SIZE,
  REQUIRED_STORAGE_BUFFERS,
} from "@/utils/hd-background-remover/constants";
import type { Device, MattingResult } from "@/utils/hd-background-remover/types";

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
type Loaded = { model: SegModel; processor: SegProcessor; RawImage: RawImageStatic; device: Device };

export type ProgressFn = (percent: number) => void;
export type PhaseFn = (phase: "loading" | "processing") => void;

// Cache the loaded model + processor per device so the AI weights download only
// once — and so a WebGPU→WASM fallback can reuse an already-built session.
const modelCache: Partial<Record<Device, Promise<Loaded>>> = {};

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

// Sizes to attempt, largest (best quality) first. Kept as the native size only
// and device-independent, matching the original tool's predictable single-rung
// ladder.
const workingSizes = (): number[] => [NATIVE_SIZE];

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

// Build (and cache) the model + processor for a specific backend.
// WebGPU uses fp16 (~115 MB, fast); WASM uses q8 (universal).
const buildModel = (device: Device, onProgress: ProgressFn): Promise<Loaded> => {
  if (!modelCache[device]) {
    modelCache[device] = (async () => {
      const TJS = await import("@huggingface/transformers");
      // Always fetch weights from the Hugging Face Hub (no local /models route).
      TJS.env.allowLocalModels = false;
      const dtype = device === "webgpu" ? "fp16" : "q8";
      const progress_callback = (p: { status?: string; progress?: number }) => {
        if (p.status === "progress" && typeof p.progress === "number") {
          onProgress(Math.min(100, Math.round(p.progress)));
        }
      };
      const model = (await TJS.AutoModel.from_pretrained(MODEL_ID, {
        device,
        dtype,
        progress_callback,
      })) as unknown as SegModel;
      const processor = (await TJS.AutoProcessor.from_pretrained(
        MODEL_ID,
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
  size: number,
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

// Run the WASM size ladder (used after a WebGPU→WASM inference fallback).
const matteOnWasm = async (
  loaded: Loaded,
  image: RawImageLike,
): Promise<RawImageLike> => {
  const sizes = workingSizes();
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

// Collapse a (possibly multi-channel) RawImage mask into one alpha byte/pixel.
const collapseMask = (mask: RawImageLike): Uint8ClampedArray => {
  const n = mask.width * mask.height;
  const md = mask.data;
  const ch = mask.channels || 1;
  const out = new Uint8ClampedArray(n);
  for (let i = 0; i < n; i++) out[i] = md[i * ch];
  return out;
};

// Public entry point. Loads a model and produces a full-resolution alpha mask,
// degrading gracefully:
//   WebGPU build fails      → rebuild on WASM
//   WebGPU inference fails   → rebuild on WASM
//   WASM out-of-memory       → retry at a smaller working resolution
//   fixed-axis shape error   → jump straight to the model's native size
export async function matte(
  sourceUrl: string,
  onProgress: ProgressFn,
  onPhase: PhaseFn,
): Promise<MattingResult> {
  onPhase("loading");
  onProgress(0);

  const device = await pickDevice();
  let loaded: Loaded;
  try {
    loaded = await buildModel(device, onProgress);
  } catch (loadErr) {
    if (device === "webgpu") loaded = await buildModel("wasm", onProgress);
    else throw loadErr;
  }

  const image = await loaded.RawImage.fromURL(sourceUrl);

  onPhase("processing");
  // Let the browser paint the overlay before a (possibly long, main-thread)
  // WASM inference; the loader's transform/opacity animations then keep
  // running on the compositor even while the CPU is busy.
  await new Promise((r) => setTimeout(r, 60));

  const sizes = workingSizes();
  let lastErr: unknown;
  let mask: RawImageLike | null = null;
  for (let i = 0; i < sizes.length; i++) {
    try {
      mask = await runMatting(loaded, image, sizes[i]);
      break;
    } catch (err) {
      lastErr = err;
      // A WebGPU device limit hit at inference time → switch to WASM and
      // restart the size ladder there.
      if (loaded.device === "webgpu") {
        onPhase("loading");
        onProgress(0);
        loaded = await buildModel("wasm", onProgress);
        onPhase("processing");
        await new Promise((r) => setTimeout(r, 60));
        mask = await matteOnWasm(loaded, image);
        break;
      }
      // Fixed spatial axes: resizing won't help, so try the native size once.
      if (isShapeError(err) && sizes[i] !== NATIVE_SIZE) {
        try {
          mask = await runMatting(loaded, image, NATIVE_SIZE);
          break;
        } catch (nativeErr) {
          lastErr = nativeErr;
          break;
        }
      }
      // Otherwise assume memory pressure and drop to the next smaller size.
    }
  }

  if (!mask) throw lastErr ?? new Error("Background removal failed.");
  return { baseMask: collapseMask(mask), width: image.width, height: image.height };
}
