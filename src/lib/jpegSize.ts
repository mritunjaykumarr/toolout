// Produces a JPEG between a minimum and maximum size in KB.

/** Adds JPEG comment segments after the start marker. Decoders skip them, so pixels are unchanged. */
export function padJpeg(bytes: Uint8Array<ArrayBuffer>, targetBytes: number): Uint8Array<ArrayBuffer> {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error("Not a JPEG file");
  let missing = targetBytes - bytes.length;
  if (missing <= 0) return bytes;
  const segments: Uint8Array[] = [];
  while (missing > 0) {
    // A segment is 2 marker bytes plus up to 65535 bytes, including its own 2-byte length.
    const size = Math.max(4, Math.min(missing, 65537));
    const segment = new Uint8Array(size).fill(0x20);
    segment.set([0xff, 0xfe, (size - 2) >> 8, (size - 2) & 0xff]);
    segments.push(segment);
    missing -= size;
  }
  const added = segments.reduce((sum, segment) => sum + segment.length, 0);
  const out = new Uint8Array(bytes.length + added);
  out.set(bytes.subarray(0, 2));
  let offset = 2;
  for (const segment of segments) {
    out.set(segment, offset);
    offset += segment.length;
  }
  out.set(bytes.subarray(2), offset);
  return out;
}

const toJpeg = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not create JPEG"))), "image/jpeg", quality),
  );

export async function encodeJpegInRange(
  canvas: HTMLCanvasElement,
  minKb: number,
  maxKb: number,
): Promise<{ blob: Blob; padded: boolean }> {
  // Portals count a KB as either 1000 or 1024 bytes. These bounds satisfy both.
  const minBytes = minKb * 1024;
  const maxBytes = maxKb * 1000;
  let low = 0.1;
  let high = 0.98;
  let best = await toJpeg(canvas, high);
  if (best.size > maxBytes) {
    best = await toJpeg(canvas, low);
    for (let step = 0; step < 8; step++) {
      const quality = (low + high) / 2;
      const blob = await toJpeg(canvas, quality);
      if (blob.size <= maxBytes) {
        best = blob;
        low = quality;
      } else {
        high = quality;
      }
    }
  }
  const target = minBytes + 512;
  if (best.size >= minBytes || target > maxBytes) return { blob: best, padded: false };
  const bytes = padJpeg(new Uint8Array(await best.arrayBuffer()), target);
  return { blob: new Blob([bytes], { type: "image/jpeg" }), padded: true };
}
