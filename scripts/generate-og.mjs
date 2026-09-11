import fs from 'fs';
import zlib from 'zlib';

function createPng(width, height) {
  // A raw RGBA bitmap
  const rowSize = width * 4 + 1; // +1 for filter byte (0)
  const buffer = Buffer.alloc(rowSize * height);

  // Background dark gradient with soft mesh glow
  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    buffer[rowOffset] = 0; // Filter: None
    const py = y / height;

    for (let x = 0; x < width; x++) {
      const px = x / width;
      const pixelOffset = rowOffset + 1 + x * 4;

      // Base dark slate background
      let r = 10 + Math.round(15 * (1 - py));
      let g = 10 + Math.round(12 * (1 - py));
      let b = 15 + Math.round(25 * (1 - py));

      // Gradient mesh 1: Rose glow top-left
      const dist1 = Math.hypot(px - 0.2, py - 0.25);
      if (dist1 < 0.6) {
        const factor = Math.cos((dist1 / 0.6) * (Math.PI / 2)) * 0.4;
        r += Math.round(244 * factor);
        g += Math.round(63 * factor);
        b += Math.round(94 * factor);
      }

      // Gradient mesh 2: Purple glow top-right
      const dist2 = Math.hypot(px - 0.8, py - 0.3);
      if (dist2 < 0.6) {
        const factor = Math.cos((dist2 / 0.6) * (Math.PI / 2)) * 0.4;
        r += Math.round(168 * factor);
        g += Math.round(85 * factor);
        b += Math.round(247 * factor);
      }

      // Gradient mesh 3: Cyan/Blue glow bottom
      const dist3 = Math.hypot(px - 0.5, py - 0.85);
      if (dist3 < 0.5) {
        const factor = Math.cos((dist3 / 0.5) * (Math.PI / 2)) * 0.35;
        r += Math.round(56 * factor);
        g += Math.round(189 * factor);
        b += Math.round(248 * factor);
      }

      // Inner card container border mockup (center card at x: 100..1100, y: 80..550)
      const inCard = (x >= 80 && x <= 1120 && y >= 70 && y <= 560);
      const isBorder = inCard && (x === 80 || x === 1120 || y === 70 || y === 560);

      if (isBorder) {
        r = Math.min(255, r + 60);
        g = Math.min(255, g + 60);
        b = Math.min(255, b + 70);
      } else if (inCard) {
        // Subtle dark translucent overlay
        r = Math.round(r * 0.85 + 15 * 0.15);
        g = Math.round(g * 0.85 + 15 * 0.15);
        b = Math.round(b * 0.85 + 20 * 0.15);
      }

      buffer[pixelOffset] = Math.min(255, r);
      buffer[pixelOffset + 1] = Math.min(255, g);
      buffer[pixelOffset + 2] = Math.min(255, b);
      buffer[pixelOffset + 3] = 255; // Alpha
    }
  }

  // Compress with zlib
  const compressed = zlib.deflateSync(buffer, { level: 9 });

  // Build PNG chunks
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);

    const typeBuf = Buffer.from(type);
    const body = Buffer.concat([typeBuf, data]);

    const crcBuf = Buffer.alloc(4);
    crcBuf.writeInt32BE(crc32(body), 0);

    return Buffer.concat([len, body, crcBuf]);
  }

  // CRC32 table
  const crcTable = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      if (c & 1) c = 0xedb88320 ^ (c >>> 1);
      else c = c >>> 1;
    }
    crcTable[n] = c;
  }

  function crc32(buf) {
    let crc = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) | 0;
  }

  // IHDR chunk
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // Bit depth: 8
  ihdr[9] = 6; // Color type: RGBA (6)
  ihdr[10] = 0; // Compression: 0
  ihdr[11] = 0; // Filter: 0
  ihdr[12] = 0; // Interlace: 0

  const ihdrChunk = chunk('IHDR', ihdr);
  const idatChunk = chunk('IDAT', compressed);
  const iendChunk = chunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

const png = createPng(1200, 630);
fs.writeFileSync('e:/mritunjay_rewamp/toolout/public/og-image.png', png);
console.log('Successfully generated 1200x630 public/og-image.png! Bytes:', png.length);
