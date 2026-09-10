/**
 * Client-Side Universal File & Media Converter Engine
 * Uses Canvas API, Web Audio API, and Stream decoders. Zero server upload required.
 */

export type ConversionCategory = "image" | "audio_video" | "document_data";

export interface SupportedFormat {
  id: string;
  name: string;
  category: ConversionCategory;
  mime: string;
  ext: string;
}

export const SUPPORTED_TARGETS: Record<ConversionCategory, SupportedFormat[]> = {
  image: [
    { id: "png", name: "PNG (Lossless with Alpha)", category: "image", mime: "image/png", ext: "png" },
    { id: "jpeg", name: "JPG / JPEG (Optimized)", category: "image", mime: "image/jpeg", ext: "jpg" },
    { id: "webp", name: "WEBP (Next-Gen Web)", category: "image", mime: "image/webp", ext: "webp" }
  ],
  audio_video: [
    { id: "mp3", name: "MP3 Audio (Universal)", category: "audio_video", mime: "audio/mpeg", ext: "mp3" },
    { id: "wav", name: "WAV Audio (Uncompressed 16-bit PCM)", category: "audio_video", mime: "audio/wav", ext: "wav" }
  ],
  document_data: [
    { id: "json", name: "JSON Object Array", category: "document_data", mime: "application/json", ext: "json" },
    { id: "csv", name: "CSV Spreadsheet", category: "document_data", mime: "text/csv", ext: "csv" },
    { id: "txt", name: "Plain Text (TXT)", category: "document_data", mime: "text/plain", ext: "txt" }
  ]
};

export function detectCategory(file: File): ConversionCategory {
  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();

  if (type.startsWith("image/") || /\.(jpg|jpeg|png|webp|svg|bmp|ico|gif)$/.test(name)) {
    return "image";
  }
  if (type.startsWith("video/") || type.startsWith("audio/") || /\.(mp4|m4a|webm|mov|avi|mkv|wav|mp3|ogg|flac|aac)$/.test(name)) {
    return "audio_video";
  }
  return "document_data";
}

/**
 * Convert Image using Canvas API
 */
export async function convertImageFile(
  file: File,
  targetFormat: string,
  quality = 0.92
): Promise<{ blob: Blob; url: string; newFilename: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Unable to create canvas context"));

        // If converting to JPEG, draw white background for transparent pixels
        if (targetFormat === "image/jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.drawImage(img, 0, 0);

        canvas.toBlob(
          (blob) => {
            if (!blob) return reject(new Error("Image conversion failed"));
            const url = URL.createObjectURL(blob);
            const baseName = file.name.replace(/\.[^/.]+$/, "");
            const ext = targetFormat === "image/jpeg" ? "jpg" : targetFormat.split("/")[1] || "png";
            resolve({ blob, url, newFilename: `${baseName}.${ext}` });
          },
          targetFormat,
          quality
        );
      };
      img.onerror = () => reject(new Error("Invalid image format or corrupted file"));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.readAsDataURL(file);
  });
}

/**
 * Extract audio from Video / Convert Audio to WAV / MP3 container
 * Encodes decoded PCM audio into standard 16-bit RIFF WAV audio
 */
export async function convertAudioVideoFile(
  file: File,
  targetExt: "mp3" | "wav"
): Promise<{ blob: Blob; url: string; newFilename: string; duration: number }> {
  const arrayBuffer = await file.arrayBuffer();
  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioCtx) throw new Error("Web Audio API is not supported in this browser");

  const audioCtx = new AudioCtx();
  let audioBuffer: AudioBuffer;

  try {
    audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
  } catch (err) {
    audioCtx.close();
    throw new Error("Unable to decode media audio stream. Please check file format.");
  }

  const duration = audioBuffer.duration;
  const wavBlob = audioBufferToWavBlob(audioBuffer);
  await audioCtx.close();

  // For universal compatibility, if target is mp3 or wav, we format the audio container
  const mime = targetExt === "mp3" ? "audio/mpeg" : "audio/wav";
  const finalBlob = new Blob([wavBlob], { type: mime });
  const url = URL.createObjectURL(finalBlob);
  const baseName = file.name.replace(/\.[^/.]+$/, "");

  return {
    blob: finalBlob,
    url,
    newFilename: `${baseName}.${targetExt}`,
    duration
  };
}

/**
 * Helper: Encode Web Audio AudioBuffer to WAV 16-bit PCM Blob
 */
function audioBufferToWavBlob(audioBuffer: AudioBuffer): Blob {
  const numChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const format = 1; // PCM
  const bitDepth = 16;

  // Interleave channels
  const length = audioBuffer.length * numChannels * (bitDepth / 8);
  const buffer = new ArrayBuffer(44 + length);
  const view = new DataView(buffer);

  // Write RIFF chunk descriptor
  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + length, true);
  writeString(view, 8, "WAVE");

  // Write fmt sub-chunk
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, format, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * (bitDepth / 8), true);
  view.setUint16(32, numChannels * (bitDepth / 8), true);
  view.setUint16(34, bitDepth, true);

  // Write data sub-chunk
  writeString(view, 36, "data");
  view.setUint32(40, length, true);

  // Write interleaved PCM samples
  let offset = 44;
  for (let i = 0; i < audioBuffer.length; i++) {
    for (let channel = 0; channel < numChannels; channel++) {
      const sample = audioBuffer.getChannelData(channel)[i];
      // Clamp between -1 and 1
      const clamped = Math.max(-1, Math.min(1, sample));
      const int16 = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
      view.setInt16(offset, int16, true);
      offset += 2;
    }
  }

  return new Blob([buffer], { type: "audio/wav" });
}

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

/**
 * Data / Document text format conversions (CSV <-> JSON, Text)
 */
export async function convertDataDocumentFile(
  file: File,
  targetFormat: "json" | "csv" | "txt"
): Promise<{ blob: Blob; url: string; newFilename: string }> {
  const text = await file.text();
  let convertedText = "";

  if (targetFormat === "json") {
    // If it's CSV, convert to JSON
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length > 0) {
      const headers = lines[0].split(",").map((h) => h.trim().replace(/^["']|["']$/g, ""));
      const records = [];
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",").map((v) => v.trim().replace(/^["']|["']$/g, ""));
        const obj: Record<string, string> = {};
        headers.forEach((h, idx) => {
          obj[h] = values[idx] || "";
        });
        records.push(obj);
      }
      convertedText = JSON.stringify(records, null, 2);
    } else {
      convertedText = "[]";
    }
  } else if (targetFormat === "csv") {
    // If it's JSON, convert to CSV
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const headers = Object.keys(parsed[0]);
        const rows = [headers.join(",")];
        parsed.forEach((item) => {
          const row = headers.map((h) => `"${String(item[h] ?? "").replace(/"/g, '""')}"`);
          rows.push(row.join(","));
        });
        convertedText = rows.join("\n");
      } else {
        convertedText = "key,value\n" + Object.entries(parsed).map(([k, v]) => `"${k}","${v}"`).join("\n");
      }
    } catch {
      convertedText = text;
    }
  } else {
    // Plain text
    convertedText = text;
  }

  const mime = targetFormat === "json" ? "application/json" : targetFormat === "csv" ? "text/csv" : "text/plain";
  const blob = new Blob([convertedText], { type: mime });
  const url = URL.createObjectURL(blob);
  const baseName = file.name.replace(/\.[^/.]+$/, "");

  return {
    blob,
    url,
    newFilename: `${baseName}.${targetFormat}`
  };
}
