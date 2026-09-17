"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft, FileText, Merge, Split, Image as ImageIcon,
  RotateCw, Stamp, Hash, Trash2, Info, Download, Upload,
  RefreshCw, CheckCircle2, AlertCircle, ShieldCheck, Zap,
  Eye, ArrowUp, ArrowDown, X, PenTool, ArrowRight,
  Minimize2, FileEdit, FileCode, Check
} from "lucide-react";
import confetti from "canvas-confetti";
import {
  mergePdfFiles,
  splitPdfFile,
  convertImagesToPdf,
  rotatePdfPages,
  watermarkPdf,
  addPageNumbersToPdf,
  deletePagesFromPdf,
  inspectPdfMetadata,
  convertWordToPdf,
  convertPdfToWord,
  compressPdf,
  type PdfMetadata,
  type CompressionResult
} from "@/lib/pdfSuiteCore";
import AdSlot from "@/components/AdSlot";
import EmptyState from "@/components/EmptyState";

type ActiveTab =
  | "merge"
  | "split"
  | "compress"
  | "word-to-pdf"
  | "pdf-to-word"
  | "images-to-pdf"
  | "rotate"
  | "watermark"
  | "page-numbers"
  | "delete-pages"
  | "inspect";

const TABS: { id: ActiveTab; label: string; icon: any; desc: string }[] = [
  { id: "merge", label: "Merge PDF", icon: Merge, desc: "Combine multiple PDF documents into a unified file in any sequence." },
  { id: "split", label: "Split / Extract", icon: Split, desc: "Extract specific page ranges (e.g. 1-3, 5) into a new PDF." },
  { id: "compress", label: "Compress PDF", icon: Minimize2, desc: "Shrink PDF byte size, strip bloated metadata, and optimize streams." },
  { id: "word-to-pdf", label: "Word to PDF", icon: FileText, desc: "Convert Microsoft Word (.docx) documents into clean A4 PDF." },
  { id: "pdf-to-word", label: "PDF to Word", icon: FileEdit, desc: "Extract structured text from PDF and convert into editable Word (.docx)." },
  { id: "images-to-pdf", label: "Images to PDF", icon: ImageIcon, desc: "Convert JPG and PNG photos into a clean multi-page PDF." },
  { id: "rotate", label: "Rotate Pages", icon: RotateCw, desc: "Rotate pages 90°, 180°, or 270° with orientation correction." },
  { id: "watermark", label: "Watermark", icon: Stamp, desc: "Stamp custom diagonal watermark text with adjustable opacity." },
  { id: "page-numbers", label: "Page Numbers", icon: Hash, desc: "Add professional 'Page X of Y' footer stamps." },
  { id: "delete-pages", label: "Delete Pages", icon: Trash2, desc: "Remove unwanted pages and export the cleaned document." },
  { id: "inspect", label: "Inspect Info", icon: Info, desc: "Inspect document metadata, creation dates, and page properties." }
];

export default function PdfSuitePage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("merge");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync tab from URL query parameter if present (e.g. /tools/pdf-suite?tab=compress)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab") as ActiveTab;
      if (tabParam && TABS.some(t => t.id === tabParam)) {
        setActiveTab(tabParam);
      }
    }
  }, []);

  // Result state
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [outputFilename, setOutputFilename] = useState<string>("document.pdf");
  const [outputStats, setOutputStats] = useState<string>("");

  // Tab 1: Merge State
  const [mergeFiles, setMergeFiles] = useState<File[]>([]);

  // Tab 2: Split State
  const [splitFile, setSplitFile] = useState<File | null>(null);
  const [splitRange, setSplitRange] = useState("1-3");

  // Tab 3: Images to PDF State
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [pageSize, setPageSize] = useState<"fit" | "a4">("fit");

  // Tab 4: Rotate State
  const [rotateFile, setRotateFile] = useState<File | null>(null);
  const [rotateAngle, setRotateAngle] = useState<90 | 180 | 270>(90);

  // Tab 5: Watermark State
  const [watermarkFile, setWatermarkFile] = useState<File | null>(null);
  const [watermarkText, setWatermarkText] = useState("CONFIDENTIAL");
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.2);

  // Tab 6: Page Numbers State
  const [pageNumberFile, setPageNumberFile] = useState<File | null>(null);

  // Tab 7: Delete Pages State
  const [deleteFile, setDeleteFile] = useState<File | null>(null);
  const [pagesToDelete, setPagesToDelete] = useState("2");

  // Tab 8: Inspect State
  const [inspectFile, setInspectFile] = useState<File | null>(null);
  const [metadata, setMetadata] = useState<PdfMetadata | null>(null);

  // Tab 9: Compress State
  const [compressFile, setCompressFile] = useState<File | null>(null);
  const [compressMode, setCompressMode] = useState<"smart" | "extreme">("smart");
  const [compressStats, setCompressStats] = useState<CompressionResult | null>(null);

  // Tab 10: Word to PDF State
  const [wordFile, setWordFile] = useState<File | null>(null);

  // Tab 11: PDF to Word State
  const [pdfToWordFile, setPdfToWordFile] = useState<File | null>(null);

  const clearResult = () => {
    setDownloadUrl(null);
    setError(null);
    setOutputStats("");
    setCompressStats(null);
  };

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    clearResult();
  };

  const celebrate = () => {
    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.6 }
    });
  };

  // 1. Merge handler
  const handleMerge = async () => {
    if (mergeFiles.length < 2) {
      setError("Please select at least 2 PDF documents to merge.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await mergePdfFiles(mergeFiles);
      setDownloadUrl(res.url);
      setOutputFilename("merged_document.pdf");
      setOutputStats(`Merged ${mergeFiles.length} files (${res.pageCount} total pages)`);
      celebrate();
    } catch (err: any) {
      setError(err.message || "Failed to merge PDF files.");
    } finally {
      setLoading(false);
    }
  };

  // 2. Split handler
  const handleSplit = async () => {
    if (!splitFile) {
      setError("Please select a PDF to split.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await splitPdfFile(splitFile, splitRange);
      setDownloadUrl(res.url);
      setOutputFilename(`extracted_pages_${splitRange}.pdf`);
      setOutputStats(`Extracted ${res.extractedPagesCount} pages`);
      celebrate();
    } catch (err: any) {
      setError(err.message || "Failed to split PDF.");
    } finally {
      setLoading(false);
    }
  };

  // 3. Images to PDF handler
  const handleImagesToPdf = async () => {
    if (imageFiles.length === 0) {
      setError("Please select at least one JPG or PNG image.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await convertImagesToPdf(imageFiles, pageSize);
      setDownloadUrl(res.url);
      setOutputFilename("converted_images.pdf");
      setOutputStats(`Compiled ${imageFiles.length} photos into ${res.pageCount}-page PDF`);
      celebrate();
    } catch (err: any) {
      setError(err.message || "Failed to convert images to PDF.");
    } finally {
      setLoading(false);
    }
  };

  // 4. Rotate handler
  const handleRotate = async () => {
    if (!rotateFile) {
      setError("Please select a PDF document to rotate.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await rotatePdfPages(rotateFile, rotateAngle);
      setDownloadUrl(res.url);
      setOutputFilename(`rotated_${rotateAngle}deg_${rotateFile.name}`);
      setOutputStats(`All pages rotated by ${rotateAngle}°`);
      celebrate();
    } catch (err: any) {
      setError(err.message || "Failed to rotate PDF.");
    } finally {
      setLoading(false);
    }
  };

  // 5. Watermark handler
  const handleWatermark = async () => {
    if (!watermarkFile || !watermarkText.trim()) {
      setError("Please select a PDF and provide watermark text.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await watermarkPdf(watermarkFile, watermarkText.trim(), { opacity: watermarkOpacity });
      setDownloadUrl(res.url);
      setOutputFilename(`watermarked_${watermarkFile.name}`);
      setOutputStats(`Stamped watermark "${watermarkText}" across all pages`);
      celebrate();
    } catch (err: any) {
      setError(err.message || "Failed to watermark PDF.");
    } finally {
      setLoading(false);
    }
  };

  // 6. Page Numbers handler
  const handlePageNumbers = async () => {
    if (!pageNumberFile) {
      setError("Please select a PDF document.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await addPageNumbersToPdf(pageNumberFile);
      setDownloadUrl(res.url);
      setOutputFilename(`numbered_${pageNumberFile.name}`);
      setOutputStats("Appended 'Page X of Y' footers across all pages");
      celebrate();
    } catch (err: any) {
      setError(err.message || "Failed to add page numbers.");
    } finally {
      setLoading(false);
    }
  };

  // 7. Delete Pages handler
  const handleDeletePages = async () => {
    if (!deleteFile || !pagesToDelete.trim()) {
      setError("Please select a PDF and specify pages to delete.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await deletePagesFromPdf(deleteFile, pagesToDelete);
      setDownloadUrl(res.url);
      setOutputFilename(`cleaned_${deleteFile.name}`);
      setOutputStats(`Removed specified pages. ${res.remainingCount} pages remaining.`);
      celebrate();
    } catch (err: any) {
      setError(err.message || "Failed to delete pages.");
    } finally {
      setLoading(false);
    }
  };

  // 8. Inspect handler
  const handleInspect = async (file: File) => {
    setInspectFile(file);
    setLoading(true);
    setError(null);
    try {
      const meta = await inspectPdfMetadata(file);
      setMetadata(meta);
    } catch (err: any) {
      setError(err.message || "Failed to read PDF metadata.");
    } finally {
      setLoading(false);
    }
  };

  const formatBytes = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // 9. Compress handler
  const handleCompress = async () => {
    if (!compressFile) {
      setError("Please select a PDF document to compress.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await compressPdf(compressFile, compressMode);
      setDownloadUrl(res.url);
      setOutputFilename(`compressed_${compressFile.name}`);
      setOutputStats(`Reduced file size by ${res.percentSaved}% (${formatBytes(res.originalBytes)} → ${formatBytes(res.compressedBytes)})`);
      setCompressStats(res);
      celebrate();
    } catch (err: any) {
      setError(err.message || "Failed to compress PDF.");
    } finally {
      setLoading(false);
    }
  };

  // 10. Word to PDF handler
  const handleWordToPdf = async () => {
    if (!wordFile) {
      setError("Please select a Microsoft Word (.docx) document.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await convertWordToPdf(wordFile);
      setDownloadUrl(res.url);
      const baseName = wordFile.name.replace(/\.[^/.]+$/, "");
      setOutputFilename(`${baseName}.pdf`);
      setOutputStats(`Successfully converted to standard A4 PDF (${res.pageCount} pages)`);
      celebrate();
    } catch (err: any) {
      setError(err.message || "Failed to convert Word document to PDF.");
    } finally {
      setLoading(false);
    }
  };

  // 11. PDF to Word handler
  const handlePdfToWord = async () => {
    if (!pdfToWordFile) {
      setError("Please select a PDF document to convert to Word.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await convertPdfToWord(pdfToWordFile);
      setDownloadUrl(res.url);
      const baseName = pdfToWordFile.name.replace(/\.[^/.]+$/, "");
      setOutputFilename(`${baseName}.docx`);
      setOutputStats(`Extracted structure into editable Microsoft Word (.docx) (${res.pageCount} pages)`);
      celebrate();
    } catch (err: any) {
      setError(err.message || "Failed to convert PDF to Word document.");
    } finally {
      setLoading(false);
    }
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
        <span className="text-zinc-200">All-in-One PDF Suite</span>
      </div>

      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.04] text-zinc-300 text-xs font-medium mb-3 border border-white/10">
          <FileText className="w-3.5 h-3.5 text-zinc-400" />
          <span>Cloud PDF Operations Engine</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          All-in-One PDF Cloud Suite
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl">
          Comprehensive cloud-grade PDF toolkit: Merge, Split, Compress, Word to PDF, PDF to Word, Convert Images, Rotate, Watermark, Number Pages, and Delete Pages. 100% processed locally in your browser with zero file size limits.
        </p>
      </div>

      {/* Featured Banner: Interactive PDF Document Editor */}
      <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-white/[0.06] via-white/[0.03] to-transparent border border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-white text-black flex items-center justify-center shrink-0 shadow-sm mt-0.5 sm:mt-0">
            <PenTool className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-white">Need to Annotate, Sign, or Redact a PDF?</h2>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-white border border-white/10">
                New Tool
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Open the interactive PDF Document Editor to draw signatures, type text callouts, blackout sensitive data, and export clean signed PDFs.
            </p>
          </div>
        </div>
        <Link
          href="/tools/pdf-editor"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 text-slate-950 text-xs font-bold transition-all shrink-0 self-stretch sm:self-auto justify-center shadow-lg shadow-sky-500/20 active:scale-[0.99]"
        >
          <span>Launch PDF Editor</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Feature Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-8 horizontal-scroll-touch sm:grid sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-11">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              title={tab.desc}
              className={`h-[74px] flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all shrink-0 sm:shrink min-w-[92px] sm:min-w-0 ${
                isActive
                  ? "bg-sky-500/15 border-sky-400 text-sky-300 font-semibold shadow-sm ring-1 ring-sky-400/30"
                  : "bg-slate-900/60 text-slate-400 border-slate-700/60 hover:border-slate-500 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <Icon className={`w-4 h-4 mb-1.5 shrink-0 ${isActive ? "text-sky-400" : "text-slate-400"}`} />
              <span className="text-[11px] leading-tight truncate w-full px-1">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Feature Workplace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Operations Workspace */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="text-sm font-semibold text-white mb-1">
                {TABS.find(t => t.id === activeTab)?.label}
              </h2>
              <p className="text-xs text-zinc-400">
                {TABS.find(t => t.id === activeTab)?.desc}
              </p>
            </div>

            {/* TAB 1: MERGE PDF */}
            {activeTab === "merge" && (
              <div className="space-y-4">
                <label className="border border-dashed border-white/20 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-white/40 hover:bg-white/[0.02] transition-colors">
                  <Upload className="w-6 h-6 text-zinc-400 mb-2" />
                  <span className="text-xs font-medium text-zinc-200 mb-1">
                    Select 2 or more PDF documents to merge
                  </span>
                  <span className="text-[11px] text-zinc-500 font-mono">
                    Hold Ctrl / Cmd to select multiple files
                  </span>
                  <input
                    type="file"
                    multiple
                    accept=".pdf"
                    onChange={e => {
                      const files = Array.from(e.target.files || []);
                      if (files.length > 0) setMergeFiles(prev => [...prev, ...files]);
                    }}
                    className="hidden"
                  />
                </label>

                {mergeFiles.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs text-zinc-400 font-mono flex justify-between">
                      <span>Order of documents ({mergeFiles.length}):</span>
                      <button onClick={() => setMergeFiles([])} className="text-rose-400 hover:underline text-[11px]">Clear all</button>
                    </div>
                    {mergeFiles.map((file, i) => (
                      <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-[#111111] border border-white/10 text-xs">
                        <div className="flex items-center gap-2 truncate pr-2">
                          <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-mono shrink-0">
                            {i + 1}
                          </span>
                          <span className="text-white truncate">{file.name}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {i > 0 && (
                            <button
                              onClick={() => {
                                const copy = [...mergeFiles];
                                const temp = copy[i];
                                copy[i] = copy[i - 1];
                                copy[i - 1] = temp;
                                setMergeFiles(copy);
                              }}
                              className="p-1 rounded hover:bg-white/10 text-zinc-400 hover:text-white"
                              title="Move Up"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                          )}
                          {i < mergeFiles.length - 1 && (
                            <button
                              onClick={() => {
                                const copy = [...mergeFiles];
                                const temp = copy[i];
                                copy[i] = copy[i + 1];
                                copy[i + 1] = temp;
                                setMergeFiles(copy);
                              }}
                              className="p-1 rounded hover:bg-white/10 text-zinc-400 hover:text-white"
                              title="Move Down"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            onClick={() => setMergeFiles(mergeFiles.filter((_, idx) => idx !== i))}
                            className="p-1 rounded hover:bg-white/10 text-zinc-400 hover:text-rose-400"
                            title="Remove"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  onClick={handleMerge}
                  disabled={loading || mergeFiles.length < 2}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 disabled:opacity-40 disabled:hover:from-sky-400 disabled:hover:to-blue-500 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 transition-all active:scale-[0.99]"
                >
                  {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Merge className="w-3.5 h-3.5" />}
                  <span>Merge {mergeFiles.length} PDFs</span>
                </button>
              </div>
            )}

            {/* TAB 2: SPLIT PDF */}
            {activeTab === "split" && (
              <div className="space-y-4">
                <label className="border border-dashed border-white/20 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-white/40 hover:bg-white/[0.02] transition-colors">
                  <Upload className="w-6 h-6 text-zinc-400 mb-2" />
                  <span className="text-xs font-medium text-zinc-200 mb-1">
                    {splitFile ? splitFile.name : "Select a PDF document to split"}
                  </span>
                  <span className="text-[11px] text-zinc-500 font-mono">
                    {splitFile ? `${(splitFile.size / 1024).toFixed(1)} KB` : "Click to browse"}
                  </span>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) setSplitFile(file);
                    }}
                    className="hidden"
                  />
                </label>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Pages to Extract (Ranges supported, e.g. 1, 3-5, 8)
                  </label>
                  <input
                    type="text"
                    value={splitRange}
                    onChange={e => setSplitRange(e.target.value)}
                    placeholder="e.g. 1-3, 5"
                    className="w-full px-3 py-2 rounded-lg bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                  />
                </div>

                <button
                  onClick={handleSplit}
                  disabled={loading || !splitFile}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 disabled:opacity-40 disabled:hover:from-sky-400 disabled:hover:to-blue-500 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 transition-all active:scale-[0.99]"
                >
                  {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Split className="w-3.5 h-3.5" />}
                  <span>Extract Pages</span>
                </button>
              </div>
            )}

            {/* TAB: COMPRESS PDF */}
            {activeTab === "compress" && (
              <div className="space-y-5">
                <label className="border border-dashed border-white/20 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-white/40 hover:bg-white/[0.02] transition-colors">
                  <Minimize2 className="w-6 h-6 text-zinc-400 mb-2" />
                  <span className="text-xs font-medium text-zinc-200 mb-1">
                    {compressFile ? compressFile.name : "Select a PDF document to compress"}
                  </span>
                  <span className="text-[11px] text-zinc-500 font-mono">
                    {compressFile ? `${formatBytes(compressFile.size)} original` : "Supports any PDF with zero upload size limit"}
                  </span>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setCompressFile(file);
                        clearResult();
                      }
                    }}
                    className="hidden"
                  />
                </label>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-2">
                    Compression Profile
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setCompressMode("smart")}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        compressMode === "smart"
                          ? "bg-white/10 border-white text-white"
                          : "bg-[#111111] border-white/10 text-zinc-400 hover:border-white/20"
                      }`}
                    >
                      <div className="text-xs font-semibold text-white mb-0.5">Smart Stream Mode</div>
                      <div className="text-[10px] text-zinc-400">Lossless structure optimization, dead xref stripping, and clean metadata pruning.</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCompressMode("extreme")}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        compressMode === "extreme"
                          ? "bg-white/10 border-white text-white"
                          : "bg-[#111111] border-white/10 text-zinc-400 hover:border-white/20"
                      }`}
                    >
                      <div className="text-xs font-semibold text-white mb-0.5">Extreme Compression</div>
                      <div className="text-[10px] text-zinc-400">Recompresses image streams & scans at optimized JPEG density. Up to 70% reduction.</div>
                    </button>
                  </div>
                </div>

                {compressStats && (
                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-400">Original Size:</span>
                      <span className="text-zinc-200 font-mono">{formatBytes(compressStats.originalBytes)}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-400">Compressed Size:</span>
                      <span className="text-white font-mono font-bold">{formatBytes(compressStats.compressedBytes)}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs pt-2 border-t border-white/10">
                      <span className="text-emerald-400 font-semibold">Total Savings:</span>
                      <span className="text-emerald-400 font-bold font-mono">
                        -{compressStats.percentSaved}% ({formatBytes(compressStats.savedBytes)})
                      </span>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleCompress}
                  disabled={loading || !compressFile}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 disabled:opacity-40 disabled:hover:from-sky-400 disabled:hover:to-blue-500 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 transition-all active:scale-[0.99]"
                >
                  {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Minimize2 className="w-3.5 h-3.5" />}
                  <span>Compress PDF File</span>
                </button>
              </div>
            )}

            {/* TAB: WORD TO PDF */}
            {activeTab === "word-to-pdf" && (
              <div className="space-y-4">
                <label className="border border-dashed border-white/20 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-white/40 hover:bg-white/[0.02] transition-colors">
                  <FileText className="w-6 h-6 text-zinc-400 mb-2" />
                  <span className="text-xs font-medium text-zinc-200 mb-1">
                    {wordFile ? wordFile.name : "Select a Word (.docx) document"}
                  </span>
                  <span className="text-[11px] text-zinc-500 font-mono">
                    {wordFile ? `${formatBytes(wordFile.size)}` : "Click or drop Microsoft Word .docx files"}
                  </span>
                  <input
                    type="file"
                    accept=".docx"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setWordFile(file);
                        clearResult();
                      }
                    }}
                    className="hidden"
                  />
                </label>

                <p className="text-xs text-zinc-400 leading-relaxed">
                  Converts Microsoft Word documents into standard A4 PDF pages with automated typography wrapping, margins, and centered page numbers.
                </p>

                <button
                  onClick={handleWordToPdf}
                  disabled={loading || !wordFile}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 disabled:opacity-40 disabled:hover:from-sky-400 disabled:hover:to-blue-500 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 transition-all active:scale-[0.99]"
                >
                  {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
                  <span>Convert Word to PDF</span>
                </button>
              </div>
            )}

            {/* TAB: PDF TO WORD */}
            {activeTab === "pdf-to-word" && (
              <div className="space-y-4">
                <label className="border border-dashed border-white/20 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-white/40 hover:bg-white/[0.02] transition-colors">
                  <FileEdit className="w-6 h-6 text-zinc-400 mb-2" />
                  <span className="text-xs font-medium text-zinc-200 mb-1">
                    {pdfToWordFile ? pdfToWordFile.name : "Select a PDF document to convert to Word"}
                  </span>
                  <span className="text-[11px] text-zinc-500 font-mono">
                    {pdfToWordFile ? `${formatBytes(pdfToWordFile.size)}` : "Extracts text layout and compiles to editable .docx"}
                  </span>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setPdfToWordFile(file);
                        clearResult();
                      }
                    }}
                    className="hidden"
                  />
                </label>

                <p className="text-xs text-zinc-400 leading-relaxed">
                  Parses lines, paragraphs, and multi-page layout from the PDF, compiling them into a native Microsoft Word (.docx) document compatible with Word, Google Docs, and LibreOffice.
                </p>

                <button
                  onClick={handlePdfToWord}
                  disabled={loading || !pdfToWordFile}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 disabled:opacity-40 disabled:hover:from-sky-400 disabled:hover:to-blue-500 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 transition-all active:scale-[0.99]"
                >
                  {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FileEdit className="w-3.5 h-3.5" />}
                  <span>Convert PDF to Word (.docx)</span>
                </button>
              </div>
            )}

            {/* TAB 3: IMAGES TO PDF */}
            {activeTab === "images-to-pdf" && (
              <div className="space-y-4">
                <label className="border border-dashed border-white/20 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-white/40 hover:bg-white/[0.02] transition-colors">
                  <ImageIcon className="w-6 h-6 text-zinc-400 mb-2" />
                  <span className="text-xs font-medium text-zinc-200 mb-1">
                    Upload JPG or PNG photos
                  </span>
                  <span className="text-[11px] text-zinc-500 font-mono">
                    Select one or multiple images to compile
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/png,image/jpeg"
                    onChange={e => {
                      const files = Array.from(e.target.files || []);
                      if (files.length > 0) setImageFiles(prev => [...prev, ...files]);
                    }}
                    className="hidden"
                  />
                </label>

                {imageFiles.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {imageFiles.map((f, i) => (
                      <span key={i} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#111111] border border-white/10 text-xs text-white">
                        <span>{f.name}</span>
                        <button onClick={() => setImageFiles(imageFiles.filter((_, idx) => idx !== i))} className="hover:text-rose-400">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-4 text-xs">
                  <label className="text-zinc-400">Page Sizing:</label>
                  <label className="flex items-center gap-1.5 text-white cursor-pointer">
                    <input
                      type="radio"
                      name="pagesize"
                      checked={pageSize === "fit"}
                      onChange={() => setPageSize("fit")}
                    />
                    <span>Fit Original Image Size</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-white cursor-pointer">
                    <input
                      type="radio"
                      name="pagesize"
                      checked={pageSize === "a4"}
                      onChange={() => setPageSize("a4")}
                    />
                    <span>Standard A4 Document</span>
                  </label>
                </div>

                <button
                  onClick={handleImagesToPdf}
                  disabled={loading || imageFiles.length === 0}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 disabled:opacity-40 disabled:hover:from-sky-400 disabled:hover:to-blue-500 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 transition-all active:scale-[0.99]"
                >
                  {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
                  <span>Generate PDF from {imageFiles.length} Photos</span>
                </button>
              </div>
            )}

            {/* TAB 4: ROTATE PDF */}
            {activeTab === "rotate" && (
              <div className="space-y-4">
                <label className="border border-dashed border-white/20 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-white/40 hover:bg-white/[0.02] transition-colors">
                  <RotateCw className="w-6 h-6 text-zinc-400 mb-2" />
                  <span className="text-xs font-medium text-zinc-200 mb-1">
                    {rotateFile ? rotateFile.name : "Select PDF document to rotate"}
                  </span>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) setRotateFile(file);
                    }}
                    className="hidden"
                  />
                </label>

                <div className="flex gap-2">
                  {[90, 180, 270].map(deg => (
                    <button
                      key={deg}
                      onClick={() => setRotateAngle(deg as any)}
                      className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors ${
                        rotateAngle === deg ? "bg-white text-black font-semibold" : "bg-[#111111] text-zinc-400 border border-white/10"
                      }`}
                    >
                      +{deg}° Clockwise
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleRotate}
                  disabled={loading || !rotateFile}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 disabled:opacity-40 disabled:hover:from-sky-400 disabled:hover:to-blue-500 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 transition-all active:scale-[0.99]"
                >
                  {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <RotateCw className="w-3.5 h-3.5" />}
                  <span>Rotate Document ({rotateAngle}°)</span>
                </button>
              </div>
            )}

            {/* TAB 5: WATERMARK */}
            {activeTab === "watermark" && (
              <div className="space-y-4">
                <label className="border border-dashed border-white/20 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-white/40 hover:bg-white/[0.02] transition-colors">
                  <Stamp className="w-6 h-6 text-zinc-400 mb-2" />
                  <span className="text-xs font-medium text-zinc-200 mb-1">
                    {watermarkFile ? watermarkFile.name : "Select PDF document to watermark"}
                  </span>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) setWatermarkFile(file);
                    }}
                    className="hidden"
                  />
                </label>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">Watermark Text</label>
                  <input
                    type="text"
                    value={watermarkText}
                    onChange={e => setWatermarkText(e.target.value)}
                    placeholder="e.g. CONFIDENTIAL / DRAFT"
                    className="w-full px-3 py-2 rounded-lg bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs text-zinc-400 mb-1.5">
                    <span>Watermark Opacity:</span>
                    <span className="font-mono text-white">{Math.round(watermarkOpacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.05"
                    max="0.8"
                    step="0.05"
                    value={watermarkOpacity}
                    onChange={e => setWatermarkOpacity(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
                  />
                </div>

                <button
                  onClick={handleWatermark}
                  disabled={loading || !watermarkFile}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 disabled:opacity-40 disabled:hover:from-sky-400 disabled:hover:to-blue-500 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 transition-all active:scale-[0.99]"
                >
                  {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Stamp className="w-3.5 h-3.5" />}
                  <span>Apply Watermark</span>
                </button>
              </div>
            )}

            {/* TAB 6: PAGE NUMBERS */}
            {activeTab === "page-numbers" && (
              <div className="space-y-4">
                <label className="border border-dashed border-white/20 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-white/40 hover:bg-white/[0.02] transition-colors">
                  <Hash className="w-6 h-6 text-zinc-400 mb-2" />
                  <span className="text-xs font-medium text-zinc-200 mb-1">
                    {pageNumberFile ? pageNumberFile.name : "Select PDF document for page numbering"}
                  </span>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) setPageNumberFile(file);
                    }}
                    className="hidden"
                  />
                </label>

                <p className="text-xs text-zinc-400 leading-relaxed">
                  Appends a clean centered footer on every page in standard <code>Page X of Y</code> format with automated count calculation.
                </p>

                <button
                  onClick={handlePageNumbers}
                  disabled={loading || !pageNumberFile}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 disabled:opacity-40 disabled:hover:from-sky-400 disabled:hover:to-blue-500 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 transition-all active:scale-[0.99]"
                >
                  {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Hash className="w-3.5 h-3.5" />}
                  <span>Add Page Numbers</span>
                </button>
              </div>
            )}

            {/* TAB 7: DELETE PAGES */}
            {activeTab === "delete-pages" && (
              <div className="space-y-4">
                <label className="border border-dashed border-white/20 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-white/40 hover:bg-white/[0.02] transition-colors">
                  <Trash2 className="w-6 h-6 text-zinc-400 mb-2" />
                  <span className="text-xs font-medium text-zinc-200 mb-1">
                    {deleteFile ? deleteFile.name : "Select PDF document to remove pages"}
                  </span>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) setDeleteFile(file);
                    }}
                    className="hidden"
                  />
                </label>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Page Numbers to Delete (e.g. 2, 4-6)
                  </label>
                  <input
                    type="text"
                    value={pagesToDelete}
                    onChange={e => setPagesToDelete(e.target.value)}
                    placeholder="e.g. 2, 4"
                    className="w-full px-3 py-2 rounded-lg bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                  />
                </div>

                <button
                  onClick={handleDeletePages}
                  disabled={loading || !deleteFile}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 disabled:opacity-40 disabled:hover:from-sky-400 disabled:hover:to-blue-500 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 transition-all active:scale-[0.99]"
                >
                  {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                  <span>Delete Specified Pages</span>
                </button>
              </div>
            )}

            {/* TAB 8: INSPECT INFO */}
            {activeTab === "inspect" && (
              <div className="space-y-4">
                <label className="border border-dashed border-white/20 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-white/40 hover:bg-white/[0.02] transition-colors">
                  <Info className="w-6 h-6 text-zinc-400 mb-2" />
                  <span className="text-xs font-medium text-zinc-200 mb-1">
                    {inspectFile ? inspectFile.name : "Select PDF document to inspect"}
                  </span>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) handleInspect(file);
                    }}
                    className="hidden"
                  />
                </label>

                {metadata && (
                  <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#111111] border border-white/10 font-mono text-xs">
                    <div>
                      <span className="text-zinc-500">Total Pages:</span>
                      <div className="text-white font-bold text-sm">{metadata.pageCount}</div>
                    </div>
                    <div>
                      <span className="text-zinc-500">File Size:</span>
                      <div className="text-white">{(metadata.fileSizeBytes / 1024).toFixed(1)} KB</div>
                    </div>
                    <div>
                      <span className="text-zinc-500">Author:</span>
                      <div className="text-zinc-300">{metadata.author || "Not disclosed"}</div>
                    </div>
                    <div>
                      <span className="text-zinc-500">Title:</span>
                      <div className="text-zinc-300">{metadata.title || "Untitled"}</div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Result & Download Output */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-4 flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-zinc-400" />
              <span>Generated Document Output</span>
            </h2>

            {downloadUrl ? (
              <div className="space-y-5">
                <div className="p-4 rounded-xl bg-[#111111] border border-white/10 space-y-2">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-[11px] text-zinc-500 font-mono">Output Status</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold">
                      READY
                    </span>
                  </div>
                  <div className="font-semibold text-white text-sm truncate">{outputFilename}</div>
                  {outputStats && (
                    <div className="text-xs text-zinc-400 font-mono">{outputStats}</div>
                  )}
                </div>

                <a
                  href={downloadUrl}
                  download={outputFilename}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 transition-all active:scale-[0.99] text-decoration-none"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Processed File</span>
                </a>
              </div>
            ) : (
              <div className="py-12 px-4">
                <EmptyState
                  icon={<FileText className="w-6 h-6 text-sky-400" />}
                  badge="PDF Output"
                  title="Document Output Ready Area"
                  description="Select a PDF operation on the left, upload your files, and click the primary action button to process and download."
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
        <h2 className="text-lg font-bold text-white">Related PDF &amp; Document Tools</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            href="/tools/pdf-editor"
            className="p-4 rounded-xl bg-[#0a0a0c] border border-white/10 hover:border-white/30 transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="text-xs font-semibold text-white mb-1 group-hover:text-rose-300 transition-colors">
                Interactive PDF Editor
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Annotate text, draw signatures, whiteout outdated content, and redact records.
              </p>
            </div>
            <div className="text-xs font-semibold text-rose-400 mt-3 inline-flex items-center gap-1">
              <span>Open Editor</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            href="/tools/image-resizer"
            className="p-4 rounded-xl bg-[#0a0a0c] border border-white/10 hover:border-white/30 transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="text-xs font-semibold text-white mb-1 group-hover:text-purple-300 transition-colors">
                Image Compressor &amp; Resizer
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Compress JPG, PNG, and WebP images with up to 80% size savings and zero quality loss.
              </p>
            </div>
            <div className="text-xs font-semibold text-purple-400 mt-3 inline-flex items-center gap-1">
              <span>Open Resizer</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            href="/tools/file-converter"
            className="p-4 rounded-xl bg-[#0a0a0c] border border-white/10 hover:border-white/30 transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="text-xs font-semibold text-white mb-1 group-hover:text-sky-300 transition-colors">
                Universal File Converter
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Transcode video to MP3, JPG to PNG, and CSV to JSON with instant client processing.
              </p>
            </div>
            <div className="text-xs font-semibold text-sky-400 mt-3 inline-flex items-center gap-1">
              <span>Open Converter</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </div>

    </div>
  );
}
