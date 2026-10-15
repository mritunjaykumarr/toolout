export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
export const MAX_IMAGE_PIXELS = 24_000_000;
const TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"]);

export function imageFileError(file: { type: string; size: number }): string | null {
  if (!TYPES.has(file.type)) return "Choose a JPG, PNG, WebP, GIF or SVG image.";
  if (!Number.isFinite(file.size) || file.size <= 0) return "This file is empty or unreadable.";
  if (file.size > MAX_IMAGE_BYTES) return "Choose an image no larger than 20 MB.";
  return null;
}

export function imageDimensionsError(width: number, height: number): string | null {
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 1 || height < 1) return "Enter positive whole-number dimensions.";
  if (width > 8192 || height > 8192 || width * height > MAX_IMAGE_PIXELS) return "Use dimensions up to 8192 pixels per side and 24 megapixels total.";
  return null;
}
