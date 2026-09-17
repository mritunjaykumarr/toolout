"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft, Upload, FileCode2, Image as ImageIcon,
  Music, Film, Download, RefreshCw, CheckCircle2,
  Sliders, Zap, AlertCircle, ArrowRight, Eye, Play, Sparkles, FileText
} from "lucide-react";
import confetti from "canvas-confetti";
import AdSlot from "@/components/AdSlot";
import EmptyState from "@/components/EmptyState";
import {
  detectCategory,
  SUPPORTED_TARGETS,
  convertImageFile,
  convertAudioVideoFile,
  convertDataDocumentFile,
  type ConversionCategory
} from "@/lib/fileConverterCore";

interface ConvertedFile {
  originalFile: File;
  targetFormat: string;
  category: ConversionCategory;
  downloadUrl: string;
  newFilename: string;
  newSize: number;
  audioDuration?: number;
  previewUrl?: string;
}

const PRESET_CONVERSIONS = [
  { label: "JPG to PNG", ext: "png", cat: "image" as const },
  { label: "PNG to JPG", ext: "jpeg", cat: "image" as const },
  { label: "MP4 to MP3", ext: "mp3", cat: "audio_video" as const },
  { label: "WEBP to PNG", ext: "png", cat: "image" as const },
  { label: "CSV to JSON", ext: "json", cat: "document_data" as const },
  { label: "JSON to CSV", ext: "csv", cat: "document_data" as const }
];

export default function FileConverterPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [category, setCategory] = useState<ConversionCategory>("image");
  const [targetFormat, setTargetFormat] = useState("png");
  const [imageQuality, setImageQuality] = useState(0.92);
  const [converting, setConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ConvertedFile | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // File selection
  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setError(null);
    setResult(null);

    const cat = detectCategory(file);
    setCategory(cat);

    // Default target format
    const targets = SUPPORTED_TARGETS[cat];
    if (targets && targets.length > 0) {
      // Pick a format different from file extension if possible
      const fileExt = file.name.split(".").pop()?.toLowerCase();
      const different = targets.find(t => t.ext !== fileExt) || targets[0];
      setTargetFormat(cat === "image" ? different.mime : different.ext);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  };

  // Convert handler
  const handleConvert = async () => {
    if (!selectedFile) return;
    setConverting(true);
    setError(null);

    try {
      if (category === "image") {
        const mime = targetFormat.includes("/") ? targetFormat : `image/${targetFormat}`;
        const output = await convertImageFile(selectedFile, mime, imageQuality);
        setResult({
          originalFile: selectedFile,
          targetFormat: mime,
          category: "image",
          downloadUrl: output.url,
          newFilename: output.newFilename,
          newSize: output.blob.size,
          previewUrl: output.url
        });
      } else if (category === "audio_video") {
        const ext = (targetFormat === "wav" ? "wav" : "mp3") as "mp3" | "wav";
        const output = await convertAudioVideoFile(selectedFile, ext);
        setResult({
          originalFile: selectedFile,
          targetFormat: ext,
          category: "audio_video",
          downloadUrl: output.url,
          newFilename: output.newFilename,
          newSize: output.blob.size,
          audioDuration: output.duration,
          previewUrl: output.url
        });
      } else {
        const fmt = (targetFormat === "csv" ? "csv" : targetFormat === "txt" ? "txt" : "json") as "json" | "csv" | "txt";
        const output = await convertDataDocumentFile(selectedFile, fmt);
        setResult({
          originalFile: selectedFile,
          targetFormat: fmt,
          category: "document_data",
          downloadUrl: output.url,
          newFilename: output.newFilename,
          newSize: output.blob.size
        });
      }

      // Celebrate conversion
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch (err: any) {
      setError(err.message || "Failed to convert file. Please check file integrity.");
    } finally {
      setConverting(false);
    }
  };

  // Format bytes helper
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className="tool-screen">
      
      {/* Breadcrumb Navigation */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">Extension &amp; Media Converter</span>
      </div>

      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.04] text-zinc-300 text-xs font-medium mb-3 border border-white/10">
          <Sliders className="w-3.5 h-3.5 text-zinc-400" />
          <span>Universal Conversion Protocol</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          Universal File Extension &amp; Media Converter
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl">
          Convert JPG to PNG, PNG to JPG, WEBP, extract MP4 video to MP3 audio, transform CSV to JSON, and convert files 100% locally in your browser with zero server uploads and zero privacy risks.
        </p>
      </div>

      {/* Quick Presets Bar */}
      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-zinc-500 font-mono">Popular shortcuts:</span>
        {PRESET_CONVERSIONS.map(preset => (
          <button
            key={preset.label}
            onClick={() => {
              setCategory(preset.cat);
              if (preset.cat === "image") {
                setTargetFormat(preset.ext === "jpeg" ? "image/jpeg" : `image/${preset.ext}`);
              } else {
                setTargetFormat(preset.ext);
              }
            }}
            className="px-2.5 py-1 rounded-md bg-[#111111] hover:bg-white/10 border border-white/10 text-zinc-300 transition-colors"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* PDF Suite Banner */}
      <div className="mb-8 p-4 rounded-xl bg-[#0a0a0a] border border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-white shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="font-semibold text-white text-xs sm:text-sm">Looking for Advanced PDF Tools? (Merge, Split, Compress, Word to PDF)</div>
            <div className="text-[11px] text-zinc-400">Perform in-browser PDF merging, page splitting, rotations, watermarking, and photo compilation with zero uploads.</div>
          </div>
        </div>
        <Link
          href="/tools/pdf-suite"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-semibold shrink-0 transition-colors"
        >
          <span>Open PDF Suite</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Dropzone & Settings */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Main Dropzone */}
          <div
            onDragOver={e => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-all ${
              selectedFile
                ? "border-white/30 bg-[#0a0a0a]"
                : "border-white/15 hover:border-white/30 bg-[#0a0a0a] hover:bg-[#111111]"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
              className="hidden"
            />

            <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4 text-white">
              {category === "image" ? (
                <ImageIcon className="w-6 h-6" />
              ) : category === "audio_video" ? (
                <Film className="w-6 h-6" />
              ) : (
                <FileCode2 className="w-6 h-6" />
              )}
            </div>

            {selectedFile ? (
              <div className="space-y-1">
                <div className="font-semibold text-white text-sm">{selectedFile.name}</div>
                <div className="text-xs text-zinc-400 font-mono">
                  {formatBytes(selectedFile.size)} · Type: {selectedFile.type || "Document"}
                </div>
                <div className="pt-2 text-[11px] text-zinc-500">Click or drop another file to change</div>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="font-semibold text-white text-sm">
                  Drop any file here, or browse from computer
                </div>
                <div className="text-xs text-zinc-400">
                  Images (JPG, PNG, WEBP), Videos &amp; Audio (MP4, WebM, WAV), Data (CSV, JSON)
                </div>
                <div className="pt-2 text-[11px] text-zinc-500 font-mono">
                  100% In-Browser · Safe &amp; Instantaneous
                </div>
              </div>
            )}
          </div>

          {/* Conversion Controls Panel */}
          {selectedFile && (
            <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Target Format Configuration
                </h3>
                <span className="text-[11px] font-mono text-zinc-400">
                  Category: {category.toUpperCase().replace("_", " & ")}
                </span>
              </div>

              {/* Target Format Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">Convert To Format</label>
                  <select
                    value={targetFormat}
                    onChange={e => setTargetFormat(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                  >
                    {category === "image" ? (
                      <>
                        <option value="image/png">PNG — Lossless with Alpha transparency</option>
                        <option value="image/jpeg">JPG / JPEG — Compressed web image</option>
                        <option value="image/webp">WEBP — Ultra modern web format</option>
                      </>
                    ) : category === "audio_video" ? (
                      <>
                        <option value="mp3">MP3 — Universal Audio Stream</option>
                        <option value="wav">WAV — High-Fidelity 16-bit PCM Audio</option>
                      </>
                    ) : (
                      <>
                        <option value="json">JSON — Structured Object Array</option>
                        <option value="csv">CSV — Comma Separated Spreadsheet</option>
                        <option value="txt">TXT — Clean Plain Text</option>
                      </>
                    )}
                  </select>
                </div>

                {/* Image quality slider if JPEG or WEBP */}
                {category === "image" && targetFormat !== "image/png" && (
                  <div>
                    <div className="flex justify-between text-xs font-medium text-zinc-400 mb-1.5">
                      <span>Compression Quality</span>
                      <span className="font-mono text-white">{Math.round(imageQuality * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="1.0"
                      step="0.05"
                      value={imageQuality}
                      onChange={e => setImageQuality(parseFloat(e.target.value))}
                      className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
                    />
                  </div>
                )}
              </div>

              {/* Convert Button */}
              <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
                <div className="text-[11px] text-zinc-500">
                  Ready to process: <strong className="text-zinc-300">{selectedFile.name}</strong>
                </div>
                <button
                  onClick={handleConvert}
                  disabled={converting}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 disabled:opacity-40 disabled:hover:from-sky-400 text-slate-950 text-xs font-bold flex items-center gap-2 shadow-lg shadow-sky-500/20 transition-all active:scale-[0.99] cursor-pointer"
                >
                  {converting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Converting in Browser...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-3.5 h-3.5" />
                      <span>Convert Now</span>
                    </>
                  )}
                </button>
              </div>

              {error && (
                <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Right Column: Converted Output & Preview */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-4 flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-zinc-400" />
              <span>Conversion Result &amp; Download</span>
            </h2>

            {result ? (
              <div className="space-y-5">
                {/* File comparison info */}
                <div className="p-4 rounded-xl bg-[#111111] border border-white/10 space-y-3">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div>
                      <div className="text-[11px] text-zinc-500 font-mono">Output Filename</div>
                      <div className="font-semibold text-white text-sm">{result.newFilename}</div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold">
                      READY
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                    <div>
                      <span className="text-zinc-500">Original Size:</span>
                      <div className="text-white mt-0.5">{formatBytes(result.originalFile.size)}</div>
                    </div>
                    <div>
                      <span className="text-zinc-500">Converted Size:</span>
                      <div className="text-emerald-400 mt-0.5">{formatBytes(result.newSize)}</div>
                    </div>
                  </div>

                  {result.audioDuration !== undefined && (
                    <div className="text-xs font-mono pt-1 text-zinc-400">
                      Audio Stream Duration: {Math.round(result.audioDuration)}s
                    </div>
                  )}
                </div>

                {/* Live Preview (Image or Audio player) */}
                {result.category === "image" && result.previewUrl && (
                  <div className="rounded-xl overflow-hidden border border-white/10 bg-black p-2 flex items-center justify-center max-h-56">
                    <img
                      src={result.previewUrl}
                      alt="Converted preview"
                      className="max-h-52 object-contain rounded"
                    />
                  </div>
                )}

                {result.category === "audio_video" && result.previewUrl && (
                  <div className="p-3 rounded-xl bg-[#111111] border border-white/10">
                    <div className="text-[11px] text-zinc-400 font-mono mb-1.5">Extracted Audio Preview:</div>
                    <audio controls className="w-full h-10">
                      <source src={result.previewUrl} type={result.targetFormat === "mp3" ? "audio/mpeg" : "audio/wav"} />
                      Your browser does not support audio playback.
                    </audio>
                  </div>
                )}

                {/* Download Button */}
                <a
                  href={result.downloadUrl}
                  download={result.newFilename}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 transition-all active:scale-[0.99] text-decoration-none cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download {result.newFilename}</span>
                </a>
              </div>
            ) : (
              <div className="py-8 px-2">
                <EmptyState
                  icon={<Upload className="w-6 h-6 text-sky-400" />}
                  badge="Conversion Pipeline"
                  title="Awaiting File Input"
                  description="Choose any media, document, or data file on the left, pick your output format, and click Convert Now."
                />
              </div>
            )}
          </div>

        </div>

      </div>

      {/* AdSense Placement */}
      <AdSlot format="horizontal" />

      {/* Related Tools */}
      <div className="pt-8 border-t border-white/[0.08] space-y-4">
        <h2 className="text-lg font-bold text-white">Related Media &amp; Document Converters</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            href="/tools/image-resizer"
            className="p-4 rounded-xl bg-[#0a0a0c] border border-white/10 hover:border-white/30 transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="text-xs font-semibold text-white mb-1 group-hover:text-purple-300 transition-colors">
                Image Compressor &amp; Resizer
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Resize exact dimensions and compress JPG, PNG, and WebP with 80% size savings.
              </p>
            </div>
            <div className="text-xs font-semibold text-purple-400 mt-3 inline-flex items-center gap-1">
              <span>Open Resizer</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            href="/tools/pdf-suite?tab=word-to-pdf"
            className="p-4 rounded-xl bg-[#0a0a0c] border border-white/10 hover:border-white/30 transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="text-xs font-semibold text-white mb-1 group-hover:text-blue-300 transition-colors">
                Word to PDF (.docx)
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Convert Word documents into clean, standardized A4 PDF files with zero formatting loss.
              </p>
            </div>
            <div className="text-xs font-semibold text-blue-400 mt-3 inline-flex items-center gap-1">
              <span>Convert Word</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            href="/tools/pdf-editor"
            className="p-4 rounded-xl bg-[#0a0a0c] border border-white/10 hover:border-white/30 transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="text-xs font-semibold text-white mb-1 group-hover:text-rose-300 transition-colors">
                Interactive PDF Document Editor
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Edit existing text, draw signatures, blackout records, and export signed PDFs.
              </p>
            </div>
            <div className="text-xs font-semibold text-rose-400 mt-3 inline-flex items-center gap-1">
              <span>Open Editor</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </div>

    </div>
  );
}
