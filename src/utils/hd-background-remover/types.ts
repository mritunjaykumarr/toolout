// Shared types for the HD Background Remover V2. Kept framework-free so the
// pure canvas/model utilities and the React hooks can both import them.

export type Device = "webgpu" | "wasm";

export type Status = "idle" | "loading" | "processing" | "done" | "error";

export type OutputFormat = "png" | "jpg" | "webp";

export type ExportScale = 1 | 2 | 4;

// "off" hides the comparison; the other two match the spec's slider + side-by-side.
export type CompareMode = "off" | "slider" | "side";

// The manual-refine brushes. "none" = not editing (pointer drives the normal
// preview/slider); the two brushes drive the erase / restore mask layers.
export type EditTool = "none" | "erase" | "restore";

export interface Dims {
  w: number;
  h: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

// Gradient / image backgrounds land in Phase 3; the shapes are declared now so
// BgSpec is forward-compatible and call sites don't churn later.
export interface GradientStop {
  color: string;
  pos: number; // 0..100
}

export interface GradientSpec {
  kind: "linear" | "radial";
  angle: number; // degrees, linear only
  stops: GradientStop[];
}

export interface ImageBgSpec {
  fit: "cover" | "contain";
  zoom: number; // 1 = fit
  offsetX: number; // -1..1 fraction of free space
  offsetY: number;
}

// The background is stored as parameters only (never the decoded bitmap, which
// lives in a ref) so it stays small and serializable in React state.
export type BgSpec =
  | { type: "transparent" }
  | { type: "color"; color: string }
  | { type: "gradient"; gradient: GradientSpec }
  | { type: "image"; image: ImageBgSpec };

export interface ExportOptions {
  format: OutputFormat;
  quality: number; // 40..100
  scale: ExportScale;
}

export interface MattingResult {
  baseMask: Uint8ClampedArray; // one byte of alpha per pixel, native resolution
  width: number;
  height: number;
}

// A single brush stroke recorded for undo/redo. We store only the dirty-rect
// slice of BOTH mask layers before and after the stroke (tens of KB regardless
// of image size) — never a flattened image. Undo writes the "before" slices
// back; redo writes the "after" slices.
export interface StrokeCommand {
  kind: "stroke";
  rect: Rect;
  eraseBefore: Uint8ClampedArray;
  eraseAfter: Uint8ClampedArray;
  restoreBefore: Uint8ClampedArray;
  restoreAfter: Uint8ClampedArray;
}

// Reserved for background-change history in a later phase; the union keeps the
// history store forward-compatible without call-site churn.
export type EditCommand = StrokeCommand;
