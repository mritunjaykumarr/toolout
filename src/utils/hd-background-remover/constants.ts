// Constants for the HD Background Remover V2. Model identifiers and the ISNet
// tuning values are ported verbatim from the original single-file tool so the
// cutout is byte-for-byte identical; the export/limit values are new.

import type { CSSProperties } from "react";
import type { BgSpec } from "./types";

// Apache-2.0 general-purpose salient-object segmentation model. Unlike MODNet,
// ISNet is trained for people, products, animals, and complex real-world scenes.
export const MODEL_ID = "Ko033/isnet-general-use-onnx";

// WebGPU is only worth using when the adapter can bind enough storage buffers
// for the ISNet graph; below this we fall back to WASM.
export const REQUIRED_STORAGE_BUFFERS = 4;

// The model's native working resolution. Kept as the only working size so the
// fallback ladder stays predictable on memory-constrained browsers.
export const NATIVE_SIZE = 1024;

// Upload guard — matches the original 20 MB limit.
export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

// Export guards. 2x/4x add no real detail beyond native, so we clamp to keep
// canvas allocation inside what browsers (and low-memory phones) will grant.
export const MAX_EXPORT_DIM = 8192; // per side
export const MAX_EXPORT_PIXELS = 32_000_000; // ~32 MP total

// Non-destructive edit history depth (Phase 2).
export const HISTORY_LIMIT = 30;

// Manual-refine brush diameters, in display pixels. The overlay converts these
// to image-space radii using the preview's display→image scale.
export const MIN_BRUSH = 8;
export const MAX_BRUSH = 180;
export const DEFAULT_BRUSH = 50;

// Default export quality for lossy formats.
export const DEFAULT_QUALITY = 92;

// Playful status lines shown while the model is thinking.
export const TOOLING_LINES = [
  "Warming up the AI engine…",
  "Reading every pixel…",
  "Finding your subject…",
  "Tracing the fine edges…",
  "Snipping the background away…",
  "Polishing the cutout…",
];

// Transparent-background checkerboard, matching the original preview surface.
export const CHECKER_STYLE: CSSProperties = {
  backgroundImage:
    "linear-gradient(45deg,#3a3a3a 25%,transparent 25%),linear-gradient(-45deg,#3a3a3a 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#3a3a3a 75%),linear-gradient(-45deg,transparent 75%,#3a3a3a 75%)",
  backgroundSize: "22px 22px",
  backgroundPosition: "0 0,0 11px,11px -11px,-11px 0",
  backgroundColor: "#242424",
};

// Solid-colour presets for the background panel. "transparent" and "custom"
// are handled separately by the panel; these are the one-tap swatches.
export const COLOR_PRESETS: { id: string; label: string; color: string }[] = [
  { id: "white", label: "White", color: "#ffffff" },
  { id: "black", label: "Black", color: "#0f1115" },
  { id: "studio", label: "Studio", color: "#e5e7eb" },
  { id: "azure", label: "Azure", color: "#2563eb" },
];

export const DEFAULT_CUSTOM_COLOR = "#2563eb";

export const TRANSPARENT_BG: BgSpec = { type: "transparent" };
