"use client";

import { useState, useRef, type DragEvent } from "react";
import Link from "next/link";
import {
  Upload,
  FileCode2,
  Image as ImageIcon,
  Film,
  Download,
  RefreshCw,
  Sliders,
  Zap,
  AlertCircle,
  ArrowRight,
  Eye,
  FileText,
} from "lucide-react";
import confetti from "canvas-confetti";
import EmptyState from "@/components/EmptyState";
import { ToolShell, Select, PrivacyNote } from "@/components/tool-shell";
import {
  detectCategory,
  SUPPORTED_TARGETS,
  convertImageFile,
  convertAudioVideoFile,
  convertDataDocumentFile,
  type ConversionCategory,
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
  { id: "jpg-png", label: "JPG to PNG", ext: "png", cat: "image" as const },
  { id: "png-jpg", label: "PNG to JPG", ext: "jpeg", cat: "image" as const },
  {
    id: "audio-wav",
    label: "Audio to WAV",
    ext: "wav",
    cat: "audio_video" as const,
  },
  { id: "webp-png", label: "WEBP to PNG", ext: "png", cat: "image" as const },
  {
    id: "csv-json",
    label: "CSV to JSON",
    ext: "json",
    cat: "document_data" as const,
  },
  {
    id: "json-csv",
    label: "JSON to CSV",
    ext: "csv",
    cat: "document_data" as const,
  },
];

export default function FileConverterPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [category, setCategory] = useState<ConversionCategory>("image");
  const [targetFormat, setTargetFormat] = useState("image/png");
  const [imageQuality, setImageQuality] = useState(0.92);
  const [converting, setConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ConvertedFile | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [activePresetId, setActivePresetId] = useState<string>("jpg-png");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // File selection
  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setError(null);
    setResult(null);

    const cat = detectCategory(file);
    setCategory(cat);

    const targets = SUPPORTED_TARGETS[cat];
    if (targets && targets.length > 0) {
      const fileExt = file.name.split(".").pop()?.toLowerCase();
      const different = targets.find((t) => t.ext !== fileExt) || targets[0];
      setTargetFormat(cat === "image" ? different.mime : different.ext);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = PRESET_CONVERSIONS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setCategory(preset.cat);
    if (preset.cat === "image") {
      setTargetFormat(
        preset.ext === "jpeg" ? "image/jpeg" : `image/${preset.ext}`
      );
    } else {
      setTargetFormat(preset.ext);
    }
  };

  // Convert handler
  const handleConvert = async () => {
    if (!selectedFile) return;
    setConverting(true);
    setError(null);

    try {
      if (category === "image") {
        const mime = targetFormat.includes("/")
          ? targetFormat
          : `image/${targetFormat}`;
        const output = await convertImageFile(selectedFile, mime, imageQuality);
        setResult({
          originalFile: selectedFile,
          targetFormat: mime,
          category: "image",
          downloadUrl: output.url,
          newFilename: output.newFilename,
          newSize: output.blob.size,
          previewUrl: output.url,
        });
      } else if (category === "audio_video") {
        const ext = "wav";
        const output = await convertAudioVideoFile(selectedFile, ext);
        setResult({
          originalFile: selectedFile,
          targetFormat: ext,
          category: "audio_video",
          downloadUrl: output.url,
          newFilename: output.newFilename,
          newSize: output.blob.size,
          audioDuration: output.duration,
          previewUrl: output.url,
        });
      } else {
        const fmt = (
          targetFormat === "csv"
            ? "csv"
            : targetFormat === "txt"
            ? "txt"
            : "json"
        ) as "json" | "csv" | "txt";
        const output = await convertDataDocumentFile(selectedFile, fmt);
        setResult({
          originalFile: selectedFile,
          targetFormat: fmt,
          category: "document_data",
          downloadUrl: output.url,
          newFilename: output.newFilename,
          newSize: output.blob.size,
        });
      }

      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to convert file. Please check file integrity.";
      setError(msg);
    } finally {
      setConverting(false);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <ToolShell
      breadcrumbs={[
        { label: "PDF & Files", href: "/tools" },
        { label: "File Converter" },
      ]}
      eyebrow="PDF & FILES · UNIVERSAL MEDIA & DATA CONVERTER"
      title="Universal File Converter."
      italicTitleWord="Converter."
      description="Convert JPG, PNG, and WebP images, extract browser-decodable audio into 16-bit WAV, and transform CSV or JSON files locally in your browser."
      icon={<Sliders className="w-7 h-7 text-[var(--text)]" />}
      iconBgColor="var(--art-sage)"
      processingMode="client"
      badges={[
        { label: "Images · WAV Audio · CSV/JSON", variant: "success" },
        { label: "Canvas & Web Audio API", variant: "neutral" },
      ]}
      presetsLabel="Popular shortcuts:"
      presets={PRESET_CONVERSIONS.map((p) => ({ id: p.id, label: p.label }))}
      activePresetId={activePresetId}
      onSelectPreset={handleSelectPreset}
      workspace={
        <div className="space-y-6">
          {/* PDF Suite Cross-Link Banner */}
          <div
            className="p-4 sm:p-5 rounded-2xl bg-[var(--art-sand)] border-[1.5px] border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
          >
            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] flex items-center justify-center text-[var(--text)] shrink-0">
                <FileText className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-[var(--text)] text-sm">
                  Looking for PDF Tools? (Merge, Split, Compress, Word to PDF)
                </div>
                <p className="text-xs text-[var(--text-2)] mt-0.5 leading-relaxed">
                  Perform in-browser PDF merging, page splitting, rotations, watermarking, and Word conversions with zero uploads.
                </p>
              </div>
            </div>
            <Link
              href="/tools/pdf-suite"
              className="editorial-btn-secondary inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold shrink-0 no-underline"
            >
              <span>Open PDF Suite</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Dropzone & Settings */}
            <div className="lg:col-span-7 space-y-6 min-w-0">
              {/* Main Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`cursor-pointer rounded-[18px] border-2 border-dashed p-8 text-center transition-all ${
                  dragOver
                    ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                    : selectedFile
                    ? "border-[var(--border)] bg-[var(--surface)]"
                    : "border-[var(--border-soft)] bg-[var(--surface-2)] hover:border-[var(--border)] hover:bg-[var(--surface)]"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelect(file);
                  }}
                  className="hidden"
                />

                <div
                  className="w-14 h-14 rounded-2xl bg-[var(--art-marigold)] border-[1.5px] border-[var(--border)] flex items-center justify-center mx-auto mb-4 text-[var(--text)]"
                  style={{ boxShadow: "3px 3px 0 var(--shadow-hard)" }}
                >
                  {category === "image" ? (
                    <ImageIcon className="w-6 h-6" aria-hidden="true" />
                  ) : category === "audio_video" ? (
                    <Film className="w-6 h-6" aria-hidden="true" />
                  ) : (
                    <FileCode2 className="w-6 h-6" aria-hidden="true" />
                  )}
                </div>

                {selectedFile ? (
                  <div className="space-y-1.5">
                    <div className="font-bold text-[var(--text)] text-base break-all">
                      {selectedFile.name}
                    </div>
                    <div className="text-xs text-[var(--text-2)] font-mono">
                      {formatBytes(selectedFile.size)} · Type:{" "}
                      {selectedFile.type || "Document"}
                    </div>
                    <div className="pt-1 text-xs text-[var(--text-3)]">
                      Click or drop another file to replace
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="font-bold text-[var(--text)] text-base">
                      Drop any file here, or browse from device
                    </div>
                    <div className="text-sm text-[var(--text-2)]">
                      Images (JPG, PNG, WEBP), Audio &amp; Video (MP4, WebM, WAV, MP3), Data (CSV, JSON)
                    </div>
                    <div className="pt-1 text-xs text-[var(--text-3)] font-mono">
                      100% In-Browser · Canvas &amp; Web Audio Engine
                    </div>
                  </div>
                )}
              </div>

              {/* Conversion Controls Panel */}
              {selectedFile && (
                <div
                  className="bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-[18px] p-5 sm:p-6 space-y-5"
                  style={{ boxShadow: "5px 5px 0 var(--shadow-hard)" }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-soft)]">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text)] m-0">
                      Target Format Configuration
                    </h2>
                    <span className="text-xs font-mono font-semibold text-[var(--text-2)] bg-[var(--surface-2)] border border-[var(--border-soft)] px-2.5 py-0.5 rounded-lg">
                      Category: {category.toUpperCase().replace("_", " & ")}
                    </span>
                  </div>

                  {/* Target Format Selector */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                    <div>
                      <label
                        htmlFor="target-format-select"
                        className="block text-xs font-semibold text-[var(--text-2)] mb-1.5"
                      >
                        Convert To Format
                      </label>
                      <Select
                        id="target-format-select"
                        value={targetFormat}
                        onChange={(e) => setTargetFormat(e.target.value)}
                      >
                        {category === "image" ? (
                          <>
                            <option value="image/png">
                              PNG — Lossless with Alpha transparency
                            </option>
                            <option value="image/jpeg">
                              JPG / JPEG — Compressed web image
                            </option>
                            <option value="image/webp">
                              WEBP — Modern web format
                            </option>
                          </>
                        ) : category === "audio_video" ? (
                          <option value="wav">
                            WAV — High-Fidelity 16-bit PCM Audio
                          </option>
                        ) : (
                          <>
                            <option value="json">
                              JSON — Structured Object Array
                            </option>
                            <option value="csv">
                              CSV — Comma Separated Spreadsheet
                            </option>
                            <option value="txt">
                              TXT — Clean Plain Text
                            </option>
                          </>
                        )}
                      </Select>
                    </div>

                    {/* Image quality slider if JPEG or WEBP */}
                    {category === "image" && targetFormat !== "image/png" && (
                      <div>
                        <div className="flex justify-between text-xs font-semibold text-[var(--text-2)] mb-2">
                          <label htmlFor="conv-quality-slider">
                            Compression Quality
                          </label>
                          <span className="font-mono text-[var(--text)] font-bold">
                            {Math.round(imageQuality * 100)}%
                          </span>
                        </div>
                        <input
                          id="conv-quality-slider"
                          type="range"
                          min="0.1"
                          max="1.0"
                          step="0.05"
                          value={imageQuality}
                          onChange={(e) =>
                            setImageQuality(parseFloat(e.target.value))
                          }
                          className="w-full accent-[var(--accent)] cursor-pointer"
                        />
                      </div>
                    )}
                  </div>

                  {/* Convert Button */}
                  <div className="pt-4 border-t border-[var(--border-soft)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs text-[var(--text-2)] truncate">
                      Ready to process:{" "}
                      <strong className="text-[var(--text)]">
                        {selectedFile.name}
                      </strong>
                    </div>
                    <button
                      type="button"
                      onClick={handleConvert}
                      disabled={converting}
                      className="editorial-btn-primary px-6 py-3 rounded-xl disabled:opacity-40 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      {converting ? (
                        <>
                          <RefreshCw
                            className="w-4 h-4 animate-spin"
                            aria-hidden="true"
                          />
                          <span>Converting in Browser...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-4 h-4" aria-hidden="true" />
                          <span>Convert Now</span>
                        </>
                      )}
                    </button>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-[var(--danger-soft)] border border-[var(--border)] text-[var(--danger)] text-xs font-medium flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{error}</span>
                    </div>
                  )}
                </div>
              )}

              <PrivacyNote
                runsInBrowser={true}
                customText="Conversion uses your browser's native Canvas API, Web Audio API, and local text streams. Files never leave your computer."
              />
            </div>

            {/* Right Column: Converted Output & Preview */}
            <div className="lg:col-span-5 space-y-6 min-w-0">
              <div
                className="bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-[18px] p-5 sm:p-6"
                style={{ boxShadow: "5px 5px 0 var(--shadow-hard)" }}
              >
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-2)] mb-4 flex items-center gap-2 m-0">
                  <Eye className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>Conversion Result &amp; Download</span>
                </h2>

                {result ? (
                  <div className="space-y-5 mt-4">
                    {/* File comparison info */}
                    <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border-soft)] space-y-3">
                      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-soft)] pb-3">
                        <div className="min-w-0">
                          <div className="text-xs text-[var(--text-3)] font-mono">
                            Output Filename
                          </div>
                          <div className="font-bold text-[var(--text)] text-sm truncate">
                            {result.newFilename}
                          </div>
                        </div>
                        <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-[var(--success-soft)] border border-[var(--border-soft)] text-[var(--success)] font-bold shrink-0">
                          READY
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                        <div>
                          <span className="text-[var(--text-3)]">
                            Original Size
                          </span>
                          <div className="text-[var(--text)] font-semibold mt-0.5">
                            {formatBytes(result.originalFile.size)}
                          </div>
                        </div>
                        <div>
                          <span className="text-[var(--text-3)]">
                            Converted Size
                          </span>
                          <div className="text-[var(--success)] font-bold mt-0.5">
                            {formatBytes(result.newSize)}
                          </div>
                        </div>
                      </div>

                      {result.audioDuration !== undefined && (
                        <div className="text-xs font-mono pt-1 text-[var(--text-2)]">
                          Audio Stream Duration:{" "}
                          {Math.round(result.audioDuration)}s
                        </div>
                      )}
                    </div>

                    {/* Live Preview (Image or Audio player) */}
                    {result.category === "image" && result.previewUrl && (
                      <div className="rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--surface-2)] p-3 flex items-center justify-center max-h-60">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={result.previewUrl}
                          alt="Converted preview"
                          className="max-h-52 max-w-full object-contain rounded"
                        />
                      </div>
                    )}

                    {result.category === "audio_video" && result.previewUrl && (
                      <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--border-soft)]">
                        <div className="text-xs text-[var(--text-2)] font-mono mb-2">
                          Extracted Audio Preview:
                        </div>
                        <audio controls className="w-full h-10">
                          <source src={result.previewUrl} type="audio/wav" />
                          Your browser does not support audio playback.
                        </audio>
                      </div>
                    )}

                    {/* Download Button */}
                    <a
                      href={result.downloadUrl}
                      download={result.newFilename}
                      className="editorial-btn-primary w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 no-underline cursor-pointer"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span className="truncate">
                        Download {result.newFilename}
                      </span>
                    </a>
                  </div>
                ) : (
                  <div className="mt-4">
                    <EmptyState
                      icon={<Upload className="w-6 h-6" />}
                      badge="Conversion Pipeline"
                      title="Awaiting File Input"
                      description="Choose any media, image, or data file on the left, pick your output format, and click Convert Now."
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      }
      whyUseTitle="Browser-Native Media & Data Conversion"
      whyUseIntro="Convert images, audio streams, and structured datasets without waiting in server upload queues or risking sensitive files on third-party conversion clouds."
      whyUseFeatures={[
        {
          title: "Canvas Image Conversion",
          description:
            "Convert between JPG, PNG, and WebP with customizable quality and automatic white-backdrop handling when saving transparent PNGs as JPEG.",
        },
        {
          title: "Web Audio WAV Extraction",
          description:
            "Decode browser-supported video and audio containers locally via Web Audio API and encode lossless 16-bit RIFF PCM WAV files.",
        },
        {
          title: "Instant CSV & JSON Transforms",
          description:
            "Parse comma-separated tables into JSON object arrays or export structured JSON arrays back into clean CSV spreadsheets.",
        },
      ]}
      idealWorkflowsTitle="Ideal Conversion Workflows"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: "Web Image Optimization",
          description:
            "Batch-prepare PNG screenshots or camera JPEGs into compact WebP assets with adjustable quality directly before publishing.",
        },
        {
          title: "Audio Track Extraction",
          description:
            "Pull clean uncompressed WAV audio tracks out of MP4 or WebM clips playable by your browser for editing or transcription.",
        },
        {
          title: "Spreadsheet to API Payloads",
          description:
            "Switch between CSV spreadsheets and structured JSON payloads cleanly in memory without running scripts.",
        },
      ]}
      faqs={[
        {
          question: "Which audio and video formats can be converted to WAV?",
          answer:
            "Conversion relies on your browser's native Web Audio decoder (AudioContext.decodeAudioData). Common MP4, WebM, WAV, MP3, OGG, and AAC tracks supported by your browser decode directly into 16-bit PCM WAV.",
        },
        {
          question: "Do I need FFmpeg or server uploads to convert files?",
          answer:
            "No. Images convert via the HTML5 Canvas API, audio extracts via Web Audio API, and CSV/JSON converts in pure JavaScript — everything stays 100% on your device.",
        },
        {
          question: "What happens to transparent areas when converting PNG to JPG?",
          answer:
            "JPEG does not support transparency, so transparent pixels are automatically filled with solid white before encoding.",
        },
      ]}
      relatedToolIds={["image-resizer", "word-to-pdf", "pdf-to-word"]}
    />
  );
}
