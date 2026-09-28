// Pure canvas compositing for the HD Background Remover. No React here — the
// hooks call these to build the subject cutout once, then recomposite it over
// any background with two draws (no model re-run). Export renders at scale.

import type { BgSpec, ExportOptions, OutputFormat, Rect } from "./types";

function get2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported in this browser.");
  return ctx;
}

function mimeFor(format: OutputFormat): string {
  return format === "png"
    ? "image/png"
    : format === "webp"
      ? "image/webp"
      : "image/jpeg";
}

// Build a full-resolution RGBA cutout: the source pixels with `alpha` written
// into the alpha channel. Returns both the canvas (drawn to the preview / used
// for export) and the backing ImageData — we KEEP that ImageData so later mask
// edits can rewrite alpha per-pixel and blit a dirty rect without ever reading
// the canvas back. Canvas storage is premultiplied, so reading a region back
// after alpha=0 would lose its RGB; holding the ImageData avoids that entirely.
export function buildSubjectData(
  source: CanvasImageSource,
  width: number,
  height: number,
  alpha: Uint8ClampedArray,
): { canvas: HTMLCanvasElement; data: ImageData } {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = get2d(canvas);
  ctx.drawImage(source, 0, 0, width, height);
  const data = ctx.getImageData(0, 0, width, height);
  const px = data.data;
  const n = width * height;
  for (let i = 0; i < n; i++) {
    px[i * 4 + 3] = alpha[i];
  }
  ctx.putImageData(data, 0, 0);
  return { canvas, data };
}

// Rewrite only `rect` of the subject's alpha from `alpha` (full-res, 1 byte/px)
// and blit just that region back. RGB lives permanently in `data`, so writing
// alpha=0 never destroys colour — we never round-trip pixels through the canvas.
export function applyAlphaRect(
  canvas: HTMLCanvasElement,
  data: ImageData,
  alpha: Uint8ClampedArray,
  width: number,
  rect: Rect,
): void {
  if (rect.w === 0 || rect.h === 0) return;
  const px = data.data;
  const x2 = rect.x + rect.w;
  const y2 = rect.y + rect.h;
  for (let y = rect.y; y < y2; y++) {
    let idx = y * width + rect.x;
    for (let x = rect.x; x < x2; x++, idx++) {
      px[idx * 4 + 3] = alpha[idx];
    }
  }
  const ctx = get2d(canvas);
  ctx.putImageData(data, 0, 0, rect.x, rect.y, rect.w, rect.h);
}

// Paint the chosen background into an already-sized context. Transparent is a
// no-op (the cleared canvas shows the checkerboard behind it). Gradient/image
// backgrounds are added in Phase 3.
export function paintBackground(
  ctx: CanvasRenderingContext2D,
  spec: BgSpec,
  width: number,
  height: number,
): void {
  if (spec.type === "color") {
    ctx.fillStyle = spec.color;
    ctx.fillRect(0, 0, width, height);
  }
  // "transparent" → leave cleared. "gradient"/"image" → Phase 3.
}

// Recomposite the subject over the background into the visible preview canvas.
// Cheap: clear → paint background → draw the pre-built subject. Called on any
// background change with no model involvement — the headline win.
export function composite(
  target: HTMLCanvasElement,
  subject: HTMLCanvasElement,
  spec: BgSpec,
  width: number,
  height: number,
): void {
  if (target.width !== width) target.width = width;
  if (target.height !== height) target.height = height;
  const ctx = get2d(target);
  ctx.clearRect(0, 0, width, height);
  paintBackground(ctx, spec, width, height);
  ctx.drawImage(subject, 0, 0);
}

// Render the composite at export scale and encode to a Blob. JPG has no alpha,
// so a transparent selection is flattened onto white to avoid a black box
// (PNG/WebP keep transparency).
export async function exportComposite(
  subject: HTMLCanvasElement,
  spec: BgSpec,
  opts: ExportOptions,
): Promise<Blob> {
  const width = subject.width * opts.scale;
  const height = subject.height * opts.scale;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = get2d(canvas);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const mime = mimeFor(opts.format);
  if (spec.type === "transparent" && mime === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
  } else {
    paintBackground(ctx, spec, width, height);
  }
  ctx.drawImage(subject, 0, 0, width, height);

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Export failed."))),
      mime,
      mime === "image/png" ? undefined : opts.quality / 100,
    );
  });
}
