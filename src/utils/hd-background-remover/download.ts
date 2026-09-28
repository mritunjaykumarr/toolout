// Download + clipboard helpers. Everything stays client-side: a Blob is turned
// into a short-lived object URL for the browser download, and copy uses the
// async Clipboard API (feature-detected — never throws on unsupported browsers
// without the caller opting in).

// Trigger a browser download for a Blob, revoking the object URL afterwards so
// we don't leak. Mirrors the object-URL pattern in the image-resizer tool.
export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Give the download a moment to start before releasing the URL.
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// True when the async Clipboard API can write image blobs (Chromium-forward).
export function canCopyImages(): boolean {
  return (
    typeof navigator !== "undefined" &&
    !!navigator.clipboard &&
    typeof navigator.clipboard.write === "function" &&
    typeof ClipboardItem !== "undefined"
  );
}

// Copy an image blob to the clipboard. Throws "clipboard-unsupported" when the
// API is missing so callers can surface a friendly message.
export async function copyBlobToClipboard(blob: Blob): Promise<void> {
  if (!canCopyImages()) throw new Error("clipboard-unsupported");
  await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
}

// Build the export filename from the original name + a suffix + extension.
export function exportFileName(original: string, ext: string): string {
  const base = original ? original.replace(/\.[^/.]+$/, "") : "image";
  return `${base}-no-bg.${ext}`;
}
