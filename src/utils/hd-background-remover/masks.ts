// Mask math for the non-destructive editing layers. The model's base alpha is
// never mutated; two edit masks sit on top of it:
//   effective[i] = max( base[i] * (255 - erase[i]) / 255 , restore[i] )
// Erasing raises `erase` (and lowers `restore`); restoring is the inverse — so
// the most recent stroke always wins and every stroke stays reversible. Every
// mask is one byte of coverage per pixel at the image's native resolution.

import type { Rect } from "./types";

const EMPTY_RECT: Rect = { x: 0, y: 0, w: 0, h: 0 };

// Allocate a zeroed mask of `n` pixels.
export function createMask(n: number): Uint8ClampedArray {
  return new Uint8ClampedArray(n);
}

// Recompute the effective alpha for every pixel inside `rect` into `out`.
export function combineAlphaRect(
  base: Uint8ClampedArray,
  erase: Uint8ClampedArray,
  restore: Uint8ClampedArray,
  out: Uint8ClampedArray,
  width: number,
  rect: Rect,
): void {
  const x2 = rect.x + rect.w;
  const y2 = rect.y + rect.h;
  for (let y = rect.y; y < y2; y++) {
    let idx = y * width + rect.x;
    for (let x = rect.x; x < x2; x++, idx++) {
      const eroded = (base[idx] * (255 - erase[idx])) / 255;
      out[idx] = eroded > restore[idx] ? eroded : restore[idx];
    }
  }
}

// Whole-image effective alpha (used on init, reset, and cancel).
export function combineAlpha(
  base: Uint8ClampedArray,
  erase: Uint8ClampedArray,
  restore: Uint8ClampedArray,
  out: Uint8ClampedArray,
): void {
  for (let i = 0; i < base.length; i++) {
    const eroded = (base[i] * (255 - erase[i])) / 255;
    out[i] = eroded > restore[i] ? eroded : restore[i];
  }
}
export type StampMode = "max" | "subtract";

// Paint a soft-edged circular dab into `mask`, clamped to the image bounds.
// "max" raises coverage toward `value`; "subtract" lowers it toward 0 by the
// same feathered amount. Returns the affected bounding rect (0×0 if off-canvas).
export function stampCircle(
  mask: Uint8ClampedArray,
  width: number,
  height: number,
  cx: number,
  cy: number,
  r: number,
  value: number,
  mode: StampMode,
): Rect {
  if (r <= 0) return EMPTY_RECT;
  const minX = Math.max(0, Math.floor(cx - r));
  const maxX = Math.min(width - 1, Math.ceil(cx + r));
  const minY = Math.max(0, Math.floor(cy - r));
  const maxY = Math.min(height - 1, Math.ceil(cy + r));
  if (maxX < minX || maxY < minY) return EMPTY_RECT;

  const r2 = r * r;
  const inner = r * 0.75; // hard core; feather only the outer quarter
  const feather = r - inner;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const d2 = dx * dx + dy * dy;
      if (d2 > r2) continue;
      const cov = feather > 0 ? Math.min(1, (r - Math.sqrt(d2)) / feather) : 1;
      const amt = value * cov;
      const idx = y * width + x;
      if (mode === "max") {
        if (amt > mask[idx]) mask[idx] = amt;
      } else if (amt > 0) {
        mask[idx] = mask[idx] - amt; // Uint8ClampedArray floors at 0
      }
    }
  }
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

// Copy the `rect` region of a mask out into a compact slice (for history).
export function sliceRect(
  mask: Uint8ClampedArray,
  width: number,
  rect: Rect,
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(rect.w * rect.h);
  for (let row = 0; row < rect.h; row++) {
    const src = (rect.y + row) * width + rect.x;
    out.set(mask.subarray(src, src + rect.w), row * rect.w);
  }
  return out;
}

// Write a compact slice back into the `rect` region of a mask.
export function writeRect(
  mask: Uint8ClampedArray,
  width: number,
  rect: Rect,
  slice: Uint8ClampedArray,
): void {
  for (let row = 0; row < rect.h; row++) {
    const dst = (rect.y + row) * width + rect.x;
    const from = row * rect.w;
    mask.set(slice.subarray(from, from + rect.w), dst);
  }
}

// Bounding union of two dirty rects (either may be null / 0×0).
export function unionRect(a: Rect | null, b: Rect): Rect {
  if (!a || a.w === 0 || a.h === 0) return b;
  if (b.w === 0 || b.h === 0) return a;
  const x1 = Math.min(a.x, b.x);
  const y1 = Math.min(a.y, b.y);
  const x2 = Math.max(a.x + a.w, b.x + b.w);
  const y2 = Math.max(a.y + a.h, b.y + b.h);
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}
