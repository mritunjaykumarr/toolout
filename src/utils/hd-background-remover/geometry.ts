// Geometry helpers for the HD Background Remover. Phase 1 needs export-scale
// clamping; the display→image coordinate mapping used by the brush lands with
// the editing tools in Phase 2.

import type { ExportScale } from "./types";
import { MAX_EXPORT_DIM, MAX_EXPORT_PIXELS } from "./constants";

// Clamp the requested export multiplier so the output canvas stays within a
// per-side dimension cap and a total pixel-area cap. Steps 4x → 2x → 1x.
export function clampExportScale(
  width: number,
  height: number,
  requested: ExportScale,
): { scale: ExportScale; reduced: boolean } {
  const fits = (s: number) =>
    width * s <= MAX_EXPORT_DIM &&
    height * s <= MAX_EXPORT_DIM &&
    width * s * height * s <= MAX_EXPORT_PIXELS;

  let scale: ExportScale = requested;
  while (scale > 1 && !fits(scale)) {
    scale = scale === 4 ? 2 : 1;
  }
  return { scale, reduced: scale !== requested };
}

// Clamp a value into [min, max].
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

// Map a pointer position (client coords) to image-pixel coords. The preview
// canvas's internal bitmap is imgW×imgH and its CSS box preserves that aspect
// ratio, so the box maps linearly to the bitmap with no letterboxing. Returns
// image-space x/y plus the display→image scale (for converting brush radius).
export function displayToImage(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  imgW: number,
  imgH: number,
): { x: number; y: number; scale: number } {
  const sx = rect.width > 0 ? imgW / rect.width : 1;
  const sy = rect.height > 0 ? imgH / rect.height : 1;
  return {
    x: (clientX - rect.left) * sx,
    y: (clientY - rect.top) * sy,
    // Uniform scale (box preserves aspect ratio); average guards tiny rounding.
    scale: (sx + sy) / 2,
  };
}
