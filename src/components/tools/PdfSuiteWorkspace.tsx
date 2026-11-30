"use client";

import { useState, useEffect, startTransition, type ComponentType } from "react";
import Link from "next/link";
import {
  FileText,
  Merge,
  Split,
  Image as ImageIcon,
  RotateCw,
  Stamp,
  Hash,
  Trash2,
  Info,
  Download,
  Upload,
  RefreshCw,
  AlertCircle,
  Eye,
  ArrowUp,
  ArrowDown,
  X,
  PenTool,
  ArrowRight,
  Minimize2,
  FileEdit,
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
  type CompressionResult,
} from "@/lib/pdfSuiteCore";
import EmptyState from "@/components/EmptyState";
import { ToolShell, Input, PrivacyNote } from "@/components/tool-shell";

export type PdfSuiteTab =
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

type ActiveTab = PdfSuiteTab;

export interface PdfSuiteWorkspaceProps {
  initialTab?: PdfSuiteTab;
  breadcrumbLabel?: string;
  eyebrow?: string;
  title?: string;
  italicTitleWord?: string;
  description?: string;
}

const TABS: {
  id: ActiveTab;
  label: string;
  icon: ComponentType<{ className?: string }>;
  desc: string;
}[] = [
  {
    id: "merge",
    label: "Merge PDF",
    icon: Merge,
    desc: "Combine multiple PDF documents into a unified file in any sequence.",
  },
  {
    id: "split",
    label: "Split / Extract",
    icon: Split,
    desc: "Extract specific page ranges (e.g. 1-3, 5) into a new PDF.",
  },
  {
    id: "compress",
    label: "Compress PDF",
    icon: Minimize2,
    desc: "Shrink PDF byte size, strip bloated metadata, and optimize streams.",
  },
  {
    id: "word-to-pdf",
    label: "Word to PDF",
    icon: FileText,
    desc: "Convert Microsoft Word (.docx) documents into clean A4 PDF.",
  },
  {
    id: "pdf-to-word",
    label: "PDF to Word",
    icon: FileEdit,
    desc: "Extract structured text from PDF and convert into editable Word (.docx).",
  },
  {
    id: "images-to-pdf",
    label: "Images to PDF",
    icon: ImageIcon,
    desc: "Convert JPG and PNG photos into a clean multi-page PDF.",
  },
  {
    id: "rotate",
    label: "Rotate Pages",
    icon: RotateCw,
    desc: "Rotate pages 90°, 180°, or 270° with orientation correction.",
  },
  {
    id: "watermark",
    label: "Watermark",
    icon: Stamp,
    desc: "Stamp custom diagonal watermark text with adjustable opacity.",
  },
  {
    id: "page-numbers",
    label: "Page Numbers",
    icon: Hash,
    desc: "Add professional 'Page X of Y' footer stamps.",
  },
  {
    id: "delete-pages",
    label: "Delete Pages",
    icon: Trash2,
    desc: "Remove unwanted pages and export the cleaned document.",
  },
  {
    id: "inspect",
    label: "Inspect Info",
    icon: Info,
    desc: "Inspect document metadata, creation dates, and page properties.",
  },
];

export default function PdfSuiteWorkspace({
  initialTab = "merge",
  breadcrumbLabel = "All-in-One PDF Suite",
  eyebrow = "PDF & FILES · 11-IN-1 TOOLKIT",
  title = "All-in-One PDF Suite.",
  italicTitleWord = "PDF Suite.",
  description = "Merge, split, compress, convert Word to PDF and PDF to Word, compile images, rotate, watermark, number pages, and delete pages locally in your browser.",
}: PdfSuiteWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialTab);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync tab from URL query parameter if present (e.g. /tools/pdf-suite?tab=compress)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab") as ActiveTab;
      if (tabParam && TABS.some((t) => t.id === tabParam)) {
        startTransition(() => setActiveTab(tabParam));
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
  const [compressMode, setCompressMode] = useState<"smart" | "extreme">(
    "smart"
  );
  const [compressStats, setCompressStats] = useState<CompressionResult | null>(
    null
  );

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
      origin: { y: 0.6 },
    });
  };

  const getErrMsg = (err: unknown, fallback: string) =>
    err instanceof Error ? err.message : fallback;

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
      setOutputStats(
        `Merged ${mergeFiles.length} files (${res.pageCount} total pages)`
      );
      celebrate();
    } catch (err: unknown) {
      setError(getErrMsg(err, "Failed to merge PDF files."));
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
    } catch (err: unknown) {
      setError(getErrMsg(err, "Failed to split PDF."));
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
      setOutputStats(
        `Compiled ${imageFiles.length} photos into ${res.pageCount}-page PDF`
      );
      celebrate();
    } catch (err: unknown) {
      setError(getErrMsg(err, "Failed to convert images to PDF."));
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
    } catch (err: unknown) {
      setError(getErrMsg(err, "Failed to rotate PDF."));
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
      const res = await watermarkPdf(watermarkFile, watermarkText.trim(), {
        opacity: watermarkOpacity,
      });
      setDownloadUrl(res.url);
      setOutputFilename(`watermarked_${watermarkFile.name}`);
      setOutputStats(`Stamped watermark "${watermarkText}" across all pages`);
      celebrate();
    } catch (err: unknown) {
      setError(getErrMsg(err, "Failed to watermark PDF."));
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
    } catch (err: unknown) {
      setError(getErrMsg(err, "Failed to add page numbers."));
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
      setOutputStats(
        `Removed specified pages. ${res.remainingCount} pages remaining.`
      );
      celebrate();
    } catch (err: unknown) {
      setError(getErrMsg(err, "Failed to delete pages."));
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
    } catch (err: unknown) {
      setError(getErrMsg(err, "Failed to read PDF metadata."));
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
      setOutputStats(
        `Reduced file size by ${res.percentSaved}% (${formatBytes(
          res.originalBytes
        )} → ${formatBytes(res.compressedBytes)})`
      );
      setCompressStats(res);
      celebrate();
    } catch (err: unknown) {
      setError(getErrMsg(err, "Failed to compress PDF."));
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
      setOutputStats(
        `Successfully converted to standard A4 PDF (${res.pageCount} pages)`
      );
      celebrate();
    } catch (err: unknown) {
      setError(getErrMsg(err, "Failed to convert Word document to PDF."));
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
      setOutputStats(
        `Extracted structure into editable Microsoft Word (.docx) (${res.pageCount} pages)`
      );
      celebrate();
    } catch (err: unknown) {
      setError(getErrMsg(err, "Failed to convert PDF to Word document."));
    } finally {
      setLoading(false);
    }
  };

  const activeTabInfo = TABS.find((t) => t.id === activeTab);

  const dropzoneClass =
    "border-2 border-dashed border-[var(--border-soft)] bg-[var(--surface-2)] rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-[var(--border)] hover:bg-[var(--surface)] transition-colors";

  return (
    <ToolShell
      breadcrumbs={[
        { label: "PDF & Files", href: "/tools" },
        { label: breadcrumbLabel },
      ]}
      eyebrow={eyebrow}
      title={title}
      italicTitleWord={italicTitleWord}
      description={description}
      icon={<FileText className="w-7 h-7 text-[var(--text)]" />}
      iconBgColor="var(--art-blush)"
      processingMode="client"
      badges={[
        { label: "11 PDF Utilities", variant: "success" },
        { label: "Zero Upload Limits", variant: "neutral" },
      ]}
      modeTabs={
        <div
          role="tablist"
          aria-label="PDF Suite Operations"
          className="flex items-center gap-2 overflow-x-auto pb-2 horizontal-scroll-touch sm:grid sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-11 sm:overflow-visible sm:pb-0"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => handleTabChange(tab.id)}
                title={tab.desc}
                className={`h-[74px] flex flex-col items-center justify-center p-2 rounded-2xl border-[1.5px] text-center transition-all shrink-0 sm:shrink min-w-[96px] sm:min-w-0 cursor-pointer ${
                  isActive
                    ? "bg-[var(--accent)] border-[var(--border)] text-[var(--accent-text-on)] font-bold shadow-[3px_3px_0_var(--shadow-hard)]"
                    : "bg-[var(--surface)] text-[var(--text-2)] border-[var(--border-soft)] hover:border-[var(--border)] hover:text-[var(--text)] hover:bg-[var(--surface-2)]"
                }`}
              >
                <Icon className="w-4 h-4 mb-1.5 shrink-0" />
                <span className="text-xs leading-tight truncate w-full px-1">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      }
      workspace={
        <div className="space-y-6">
          {/* Featured Banner: Interactive PDF Document Editor */}
          <div
            className="p-4 sm:p-5 rounded-2xl bg-[var(--art-sand)] border-[1.5px] border-[var(--border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] text-[var(--text)] flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
                <PenTool className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-bold text-[var(--text)] m-0">
                    Need to Annotate, Sign, or Cover PDF Content?
                  </h2>
                  <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[var(--surface)] text-[var(--text)] border border-[var(--border)]">
                    Editor
                  </span>
                </div>
                <p className="text-xs text-[var(--text-2)] mt-1 leading-relaxed">
                  Open the interactive PDF Document Editor to draw signatures, type text callouts, add visual overlays, and export clean signed PDFs.
                </p>
              </div>
            </div>
            <Link
              href="/tools/pdf-editor"
              className="editorial-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold shrink-0 self-stretch sm:self-auto justify-center no-underline"
            >
              <span>Launch PDF Editor</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Main Feature Workplace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Operations Workspace */}
            <div className="lg:col-span-7 space-y-6 min-w-0">
              <div
                className="bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-[18px] p-5 sm:p-6 space-y-5"
                style={{ boxShadow: "5px 5px 0 var(--shadow-hard)" }}
              >
                <div className="pb-3 border-b border-[var(--border-soft)]">
                  <h2 className="text-base font-bold text-[var(--text)] mb-1">
                    {activeTabInfo?.label}
                  </h2>
                  <p className="text-xs text-[var(--text-2)]">
                    {activeTabInfo?.desc}
                  </p>
                </div>

                {/* TAB 1: MERGE PDF */}
                {activeTab === "merge" && (
                  <div className="space-y-4">
                    <label className={dropzoneClass}>
                      <Upload
                        className="w-6 h-6 text-[var(--accent)] mb-2"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-[var(--text)] mb-1">
                        Select 2 or more PDF documents to merge
                      </span>
                      <span className="text-xs text-[var(--text-3)] font-mono">
                        Hold Ctrl / Cmd to select multiple files
                      </span>
                      <input
                        type="file"
                        multiple
                        accept=".pdf"
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          if (files.length > 0)
                            setMergeFiles((prev) => [...prev, ...files]);
                        }}
                        className="hidden"
                      />
                    </label>

                    {mergeFiles.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-xs text-[var(--text-2)] font-mono flex justify-between items-center">
                          <span>
                            Order of documents ({mergeFiles.length}):
                          </span>
                          <button
                            type="button"
                            onClick={() => setMergeFiles([])}
                            className="theme-link text-xs cursor-pointer bg-transparent border-0 p-0"
                          >
                            Clear all
                          </button>
                        </div>
                        {mergeFiles.map((file, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] text-xs gap-2"
                          >
                            <div className="flex items-center gap-2.5 truncate min-w-0">
                              <span className="w-6 h-6 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-xs font-mono font-bold text-[var(--text)] shrink-0">
                                {i + 1}
                              </span>
                              <span className="text-[var(--text)] font-medium truncate">
                                {file.name}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {i > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const copy = [...mergeFiles];
                                    const temp = copy[i];
                                    copy[i] = copy[i - 1];
                                    copy[i - 1] = temp;
                                    setMergeFiles(copy);
                                  }}
                                  className="p-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border-soft)] hover:border-[var(--border)] text-[var(--text-2)] hover:text-[var(--text)] cursor-pointer"
                                  title="Move Up"
                                  aria-label={`Move ${file.name} up`}
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {i < mergeFiles.length - 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const copy = [...mergeFiles];
                                    const temp = copy[i];
                                    copy[i] = copy[i + 1];
                                    copy[i + 1] = temp;
                                    setMergeFiles(copy);
                                  }}
                                  className="p-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border-soft)] hover:border-[var(--border)] text-[var(--text-2)] hover:text-[var(--text)] cursor-pointer"
                                  title="Move Down"
                                  aria-label={`Move ${file.name} down`}
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setMergeFiles(
                                    mergeFiles.filter((_, idx) => idx !== i)
                                  )
                                }
                                className="p-1.5 rounded-lg bg-[var(--danger-soft)] border border-[var(--border-soft)] text-[var(--danger)] hover:border-[var(--border)] cursor-pointer"
                                title="Remove"
                                aria-label={`Remove ${file.name}`}
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleMerge}
                      disabled={loading || mergeFiles.length < 2}
                      className="editorial-btn-primary w-full py-3 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {loading ? (
                        <RefreshCw
                          className="w-4 h-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Merge className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>Merge {mergeFiles.length} PDFs</span>
                    </button>
                  </div>
                )}

                {/* TAB 2: SPLIT PDF */}
                {activeTab === "split" && (
                  <div className="space-y-4">
                    <label className={dropzoneClass}>
                      <Upload
                        className="w-6 h-6 text-[var(--accent)] mb-2"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-[var(--text)] mb-1 break-all">
                        {splitFile
                          ? splitFile.name
                          : "Select a PDF document to split"}
                      </span>
                      <span className="text-xs text-[var(--text-3)] font-mono">
                        {splitFile
                          ? `${(splitFile.size / 1024).toFixed(1)} KB`
                          : "Click to browse"}
                      </span>
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setSplitFile(file);
                        }}
                        className="hidden"
                      />
                    </label>

                    <div>
                      <label
                        htmlFor="split-range-input"
                        className="block text-xs font-semibold text-[var(--text-2)] mb-1.5"
                      >
                        Pages to Extract (Ranges supported, e.g. 1, 3-5, 8)
                      </label>
                      <Input
                        id="split-range-input"
                        type="text"
                        value={splitRange}
                        onChange={(e) => setSplitRange(e.target.value)}
                        placeholder="e.g. 1-3, 5"
                        className="font-mono"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleSplit}
                      disabled={loading || !splitFile}
                      className="editorial-btn-primary w-full py-3 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {loading ? (
                        <RefreshCw
                          className="w-4 h-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Split className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>Extract Pages</span>
                    </button>
                  </div>
                )}

                {/* TAB: COMPRESS PDF */}
                {activeTab === "compress" && (
                  <div className="space-y-5">
                    <label className={dropzoneClass}>
                      <Minimize2
                        className="w-6 h-6 text-[var(--accent)] mb-2"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-[var(--text)] mb-1 break-all">
                        {compressFile
                          ? compressFile.name
                          : "Select a PDF document to compress"}
                      </span>
                      <span className="text-xs text-[var(--text-3)] font-mono">
                        {compressFile
                          ? `${formatBytes(compressFile.size)} original`
                          : "Supports any PDF with zero upload size limit"}
                      </span>
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => {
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
                      <span className="block text-xs font-semibold text-[var(--text-2)] mb-2">
                        Compression Profile
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setCompressMode("smart")}
                          aria-pressed={compressMode === "smart"}
                          className={`p-3.5 rounded-2xl border-[1.5px] text-left transition-all cursor-pointer ${
                            compressMode === "smart"
                              ? "bg-[var(--accent-soft)] border-[var(--border)] text-[var(--text)] shadow-[3px_3px_0_var(--shadow-hard)]"
                              : "bg-[var(--surface-2)] border-[var(--border-soft)] text-[var(--text-2)] hover:border-[var(--border)]"
                          }`}
                        >
                          <div className="text-xs font-bold text-[var(--text)] mb-1">
                            Smart Stream Mode
                          </div>
                          <div className="text-xs text-[var(--text-2)] leading-relaxed">
                            Lossless structure optimization, dead xref stripping, and clean metadata pruning.
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCompressMode("extreme")}
                          aria-pressed={compressMode === "extreme"}
                          className={`p-3.5 rounded-2xl border-[1.5px] text-left transition-all cursor-pointer ${
                            compressMode === "extreme"
                              ? "bg-[var(--accent-soft)] border-[var(--border)] text-[var(--text)] shadow-[3px_3px_0_var(--shadow-hard)]"
                              : "bg-[var(--surface-2)] border-[var(--border-soft)] text-[var(--text-2)] hover:border-[var(--border)]"
                          }`}
                        >
                          <div className="text-xs font-bold text-[var(--text)] mb-1">
                            Extreme Compression
                          </div>
                          <div className="text-xs text-[var(--text-2)] leading-relaxed">
                            Recompresses image streams &amp; scans at optimized JPEG density. Up to 70% reduction.
                          </div>
                        </button>
                      </div>
                    </div>

                    {compressStats && (
                      <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border-soft)] space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[var(--text-2)]">
                            Original Size:
                          </span>
                          <span className="text-[var(--text)] font-mono font-semibold">
                            {formatBytes(compressStats.originalBytes)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[var(--text-2)]">
                            Compressed Size:
                          </span>
                          <span className="text-[var(--text)] font-mono font-bold">
                            {formatBytes(compressStats.compressedBytes)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs pt-2 border-t border-[var(--border-soft)]">
                          <span className="text-[var(--success)] font-bold">
                            Total Savings:
                          </span>
                          <span className="text-[var(--success)] font-bold font-mono">
                            -{compressStats.percentSaved}% (
                            {formatBytes(compressStats.savedBytes)})
                          </span>
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleCompress}
                      disabled={loading || !compressFile}
                      className="editorial-btn-primary w-full py-3 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {loading ? (
                        <RefreshCw
                          className="w-4 h-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Minimize2 className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>Compress PDF File</span>
                    </button>
                  </div>
                )}

                {/* TAB: WORD TO PDF */}
                {activeTab === "word-to-pdf" && (
                  <div className="space-y-4">
                    <label className={dropzoneClass}>
                      <FileText
                        className="w-6 h-6 text-[var(--accent)] mb-2"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-[var(--text)] mb-1 break-all">
                        {wordFile
                          ? wordFile.name
                          : "Select a Word (.docx) document"}
                      </span>
                      <span className="text-xs text-[var(--text-3)] font-mono">
                        {wordFile
                          ? `${formatBytes(wordFile.size)}`
                          : "Click or drop Microsoft Word .docx files"}
                      </span>
                      <input
                        type="file"
                        accept=".docx"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setWordFile(file);
                            clearResult();
                          }
                        }}
                        className="hidden"
                      />
                    </label>

                    <p className="text-xs text-[var(--text-2)] leading-relaxed">
                      Converts Microsoft Word documents into standard A4 PDF pages with automated typography wrapping, margins, and centered page numbers.
                    </p>

                    <button
                      type="button"
                      onClick={handleWordToPdf}
                      disabled={loading || !wordFile}
                      className="editorial-btn-primary w-full py-3 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {loading ? (
                        <RefreshCw
                          className="w-4 h-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <FileText className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>Convert Word to PDF</span>
                    </button>
                  </div>
                )}

                {/* TAB: PDF TO WORD */}
                {activeTab === "pdf-to-word" && (
                  <div className="space-y-4">
                    <label className={dropzoneClass}>
                      <FileEdit
                        className="w-6 h-6 text-[var(--accent)] mb-2"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-[var(--text)] mb-1 break-all">
                        {pdfToWordFile
                          ? pdfToWordFile.name
                          : "Select a PDF document to convert to Word"}
                      </span>
                      <span className="text-xs text-[var(--text-3)] font-mono">
                        {pdfToWordFile
                          ? `${formatBytes(pdfToWordFile.size)}`
                          : "Extracts text layout and compiles to editable .docx"}
                      </span>
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setPdfToWordFile(file);
                            clearResult();
                          }
                        }}
                        className="hidden"
                      />
                    </label>

                    <p className="text-xs text-[var(--text-2)] leading-relaxed">
                      Parses lines, paragraphs, and multi-page layout from the PDF, compiling them into a native Microsoft Word (.docx) document compatible with Word, Google Docs, and LibreOffice.
                    </p>

                    <button
                      type="button"
                      onClick={handlePdfToWord}
                      disabled={loading || !pdfToWordFile}
                      className="editorial-btn-primary w-full py-3 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {loading ? (
                        <RefreshCw
                          className="w-4 h-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <FileEdit className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>Convert PDF to Word (.docx)</span>
                    </button>
                  </div>
                )}

                {/* TAB 3: IMAGES TO PDF */}
                {activeTab === "images-to-pdf" && (
                  <div className="space-y-4">
                    <label className={dropzoneClass}>
                      <ImageIcon
                        className="w-6 h-6 text-[var(--accent)] mb-2"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-[var(--text)] mb-1">
                        Upload JPG or PNG photos
                      </span>
                      <span className="text-xs text-[var(--text-3)] font-mono">
                        Select one or multiple images to compile
                      </span>
                      <input
                        type="file"
                        multiple
                        accept="image/png,image/jpeg"
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          if (files.length > 0)
                            setImageFiles((prev) => [...prev, ...files]);
                        }}
                        className="hidden"
                      />
                    </label>

                    {imageFiles.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {imageFiles.map((f, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] text-xs font-medium text-[var(--text)]"
                          >
                            <span className="truncate max-w-[180px]">
                              {f.name}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setImageFiles(
                                  imageFiles.filter((_, idx) => idx !== i)
                                )
                              }
                              className="text-[var(--text-3)] hover:text-[var(--danger)] cursor-pointer"
                              aria-label={`Remove ${f.name}`}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      <span className="font-semibold text-[var(--text-2)]">
                        Page Sizing:
                      </span>
                      <label className="flex items-center gap-1.5 text-[var(--text)] font-medium cursor-pointer">
                        <input
                          type="radio"
                          name="pagesize"
                          checked={pageSize === "fit"}
                          onChange={() => setPageSize("fit")}
                          className="accent-[var(--accent)]"
                        />
                        <span>Fit Original Image Size</span>
                      </label>
                      <label className="flex items-center gap-1.5 text-[var(--text)] font-medium cursor-pointer">
                        <input
                          type="radio"
                          name="pagesize"
                          checked={pageSize === "a4"}
                          onChange={() => setPageSize("a4")}
                          className="accent-[var(--accent)]"
                        />
                        <span>Standard A4 Document</span>
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={handleImagesToPdf}
                      disabled={loading || imageFiles.length === 0}
                      className="editorial-btn-primary w-full py-3 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {loading ? (
                        <RefreshCw
                          className="w-4 h-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <FileText className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>
                        Generate PDF from {imageFiles.length} Photos
                      </span>
                    </button>
                  </div>
                )}

                {/* TAB 4: ROTATE PDF */}
                {activeTab === "rotate" && (
                  <div className="space-y-4">
                    <label className={dropzoneClass}>
                      <RotateCw
                        className="w-6 h-6 text-[var(--accent)] mb-2"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-[var(--text)] mb-1 break-all">
                        {rotateFile
                          ? rotateFile.name
                          : "Select PDF document to rotate"}
                      </span>
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setRotateFile(file);
                        }}
                        className="hidden"
                      />
                    </label>

                    <div className="grid grid-cols-3 gap-2.5">
                      {([90, 180, 270] as const).map((deg) => {
                        const active = rotateAngle === deg;
                        return (
                          <button
                            key={deg}
                            type="button"
                            onClick={() => setRotateAngle(deg)}
                            aria-pressed={active}
                            className={`py-2.5 px-2 rounded-xl text-xs font-semibold border-[1.5px] transition-all cursor-pointer ${
                              active
                                ? "bg-[var(--text)] text-[var(--bg)] border-[var(--border)] shadow-[2px_2px_0_var(--shadow-hard)]"
                                : "bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--border-soft)] hover:border-[var(--border)] hover:text-[var(--text)]"
                            }`}
                          >
                            +{deg}° Clockwise
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={handleRotate}
                      disabled={loading || !rotateFile}
                      className="editorial-btn-primary w-full py-3 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {loading ? (
                        <RefreshCw
                          className="w-4 h-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <RotateCw className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>Rotate Document ({rotateAngle}°)</span>
                    </button>
                  </div>
                )}

                {/* TAB 5: WATERMARK */}
                {activeTab === "watermark" && (
                  <div className="space-y-4">
                    <label className={dropzoneClass}>
                      <Stamp
                        className="w-6 h-6 text-[var(--accent)] mb-2"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-[var(--text)] mb-1 break-all">
                        {watermarkFile
                          ? watermarkFile.name
                          : "Select PDF document to watermark"}
                      </span>
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setWatermarkFile(file);
                        }}
                        className="hidden"
                      />
                    </label>

                    <div>
                      <label
                        htmlFor="watermark-text-input"
                        className="block text-xs font-semibold text-[var(--text-2)] mb-1.5"
                      >
                        Watermark Text
                      </label>
                      <Input
                        id="watermark-text-input"
                        type="text"
                        value={watermarkText}
                        onChange={(e) => setWatermarkText(e.target.value)}
                        placeholder="e.g. CONFIDENTIAL / DRAFT"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-[var(--text-2)] mb-1.5">
                        <label
                          htmlFor="watermark-opacity-range"
                          className="font-semibold"
                        >
                          Watermark Opacity
                        </label>
                        <span className="font-mono font-bold text-[var(--text)]">
                          {Math.round(watermarkOpacity * 100)}%
                        </span>
                      </div>
                      <input
                        id="watermark-opacity-range"
                        type="range"
                        min="0.05"
                        max="0.8"
                        step="0.05"
                        value={watermarkOpacity}
                        onChange={(e) =>
                          setWatermarkOpacity(parseFloat(e.target.value))
                        }
                        className="w-full accent-[var(--accent)] cursor-pointer"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleWatermark}
                      disabled={loading || !watermarkFile}
                      className="editorial-btn-primary w-full py-3 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {loading ? (
                        <RefreshCw
                          className="w-4 h-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Stamp className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>Apply Watermark</span>
                    </button>
                  </div>
                )}

                {/* TAB 6: PAGE NUMBERS */}
                {activeTab === "page-numbers" && (
                  <div className="space-y-4">
                    <label className={dropzoneClass}>
                      <Hash
                        className="w-6 h-6 text-[var(--accent)] mb-2"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-[var(--text)] mb-1 break-all">
                        {pageNumberFile
                          ? pageNumberFile.name
                          : "Select PDF document for page numbering"}
                      </span>
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setPageNumberFile(file);
                        }}
                        className="hidden"
                      />
                    </label>

                    <p className="text-xs text-[var(--text-2)] leading-relaxed">
                      Appends a clean centered footer on every page in standard{" "}
                      <code className="font-mono bg-[var(--surface-2)] px-1.5 py-0.5 rounded border border-[var(--border-soft)]">
                        Page X of Y
                      </code>{" "}
                      format with automated count calculation.
                    </p>

                    <button
                      type="button"
                      onClick={handlePageNumbers}
                      disabled={loading || !pageNumberFile}
                      className="editorial-btn-primary w-full py-3 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {loading ? (
                        <RefreshCw
                          className="w-4 h-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Hash className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>Add Page Numbers</span>
                    </button>
                  </div>
                )}

                {/* TAB 7: DELETE PAGES */}
                {activeTab === "delete-pages" && (
                  <div className="space-y-4">
                    <label className={dropzoneClass}>
                      <Trash2
                        className="w-6 h-6 text-[var(--accent)] mb-2"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-[var(--text)] mb-1 break-all">
                        {deleteFile
                          ? deleteFile.name
                          : "Select PDF document to remove pages"}
                      </span>
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setDeleteFile(file);
                        }}
                        className="hidden"
                      />
                    </label>

                    <div>
                      <label
                        htmlFor="delete-pages-input"
                        className="block text-xs font-semibold text-[var(--text-2)] mb-1.5"
                      >
                        Page Numbers to Delete (e.g. 2, 4-6)
                      </label>
                      <Input
                        id="delete-pages-input"
                        type="text"
                        value={pagesToDelete}
                        onChange={(e) => setPagesToDelete(e.target.value)}
                        placeholder="e.g. 2, 4"
                        className="font-mono"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleDeletePages}
                      disabled={loading || !deleteFile}
                      className="editorial-btn-primary w-full py-3 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {loading ? (
                        <RefreshCw
                          className="w-4 h-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>Delete Specified Pages</span>
                    </button>
                  </div>
                )}

                {/* TAB 8: INSPECT INFO */}
                {activeTab === "inspect" && (
                  <div className="space-y-4">
                    <label className={dropzoneClass}>
                      <Info
                        className="w-6 h-6 text-[var(--accent)] mb-2"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-[var(--text)] mb-1 break-all">
                        {inspectFile
                          ? inspectFile.name
                          : "Select PDF document to inspect"}
                      </span>
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleInspect(file);
                        }}
                        className="hidden"
                      />
                    </label>

                    {metadata && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border-soft)] font-mono text-xs">
                        <div>
                          <span className="text-[var(--text-3)]">
                            Total Pages
                          </span>
                          <div className="text-[var(--text)] font-bold text-sm mt-0.5">
                            {metadata.pageCount}
                          </div>
                        </div>
                        <div>
                          <span className="text-[var(--text-3)]">
                            File Size
                          </span>
                          <div className="text-[var(--text)] font-semibold mt-0.5">
                            {(metadata.fileSizeBytes / 1024).toFixed(1)} KB
                          </div>
                        </div>
                        <div>
                          <span className="text-[var(--text-3)]">Author</span>
                          <div className="text-[var(--text-2)] mt-0.5 truncate">
                            {metadata.author || "Not disclosed"}
                          </div>
                        </div>
                        <div>
                          <span className="text-[var(--text-3)]">Title</span>
                          <div className="text-[var(--text-2)] mt-0.5 truncate">
                            {metadata.title || "Untitled"}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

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

              <PrivacyNote
                runsInBrowser={true}
                customText="All PDF merging, splitting, compression, and DOCX conversions run locally in your browser memory via pdf-lib, PDF.js, mammoth, and docx."
              />
            </div>

            {/* Right Column: Result & Download Output */}
            <div className="lg:col-span-5 space-y-6 min-w-0">
              <div
                className="bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-[18px] p-5 sm:p-6"
                style={{ boxShadow: "5px 5px 0 var(--shadow-hard)" }}
              >
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-2)] mb-4 flex items-center gap-2 m-0">
                  <Eye className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>Generated Document Output</span>
                </h2>

                {downloadUrl ? (
                  <div className="space-y-5 mt-4">
                    <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--border-soft)] space-y-2.5">
                      <div className="flex items-center justify-between border-b border-[var(--border-soft)] pb-2.5">
                        <span className="text-xs text-[var(--text-3)] font-mono">
                          Output Status
                        </span>
                        <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-[var(--success-soft)] border border-[var(--border-soft)] text-[var(--success)] font-bold">
                          READY
                        </span>
                      </div>
                      <div className="font-bold text-[var(--text)] text-sm truncate">
                        {outputFilename}
                      </div>
                      {outputStats && (
                        <div className="text-xs text-[var(--text-2)] font-mono">
                          {outputStats}
                        </div>
                      )}
                    </div>

                    <a
                      href={downloadUrl}
                      download={outputFilename}
                      className="editorial-btn-primary w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 no-underline cursor-pointer"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Download Processed File</span>
                    </a>
                  </div>
                ) : (
                  <div className="mt-4">
                    <EmptyState
                      icon={<FileText className="w-6 h-6" />}
                      badge="PDF Output"
                      title="Document Output Ready Area"
                      description="Select a PDF operation on the left, upload your files, and click the primary action button to process and download."
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      }
      whyUseTitle="Complete Browser-Native PDF Suite"
      whyUseIntro="Handle everyday document preparation — from merging application attachments and shrinking scanned packets to converting Word and PDF files — in a single distraction-free workspace."
      whyUseFeatures={[
        {
          title: "11 Essential PDF Tools in One Place",
          description:
            "Merge, split, compress, rotate, watermark, number pages, delete pages, inspect metadata, and convert between Word (.docx), images, and PDF.",
        },
        {
          title: "Smart & Extreme Compression",
          description:
            "Strip redundant metadata with lossless stream compaction or recompress heavy scan pages for up to 70% smaller PDFs.",
        },
        {
          title: "Zero Watermarks & Zero Upload Limits",
          description:
            "All parsing and rebuilding runs inside your browser without upload size caps, daily quotas, or account sign-ups.",
        },
      ]}
      idealWorkflowsTitle="Ideal PDF Suite Workflows"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: "Application Packet Assembly",
          description:
            "Combine resumes, cover letters, certificates, and scanned images into a single ordered, page-numbered PDF ready for submission.",
        },
        {
          title: "Word & PDF Round-Tripping",
          description:
            "Convert clean Word (.docx) drafts to A4 PDFs or extract readable PDF text back into editable Word paragraphs for fast revisions.",
        },
        {
          title: "Document Cleanup & Protection",
          description:
            "Delete blank or outdated pages, fix sideways scans by 90°/180°/270°, and stamp diagonal confidential watermarks before sharing.",
        },
      ]}
      faqs={[
        {
          question: "Are my PDFs or Word documents uploaded to a server?",
          answer:
            "No. Every operation in ToolOut PDF Suite — merging, splitting, compressing, Word conversion, watermarking, and metadata inspection — runs entirely inside your browser using pdf-lib, PDF.js, mammoth, and docx.",
        },
        {
          question:
            "What is the difference between Smart Stream and Extreme PDF compression?",
          answer:
            "Smart Stream Mode strips redundant metadata and optimizes object streams without altering page visuals. Extreme Compression renders and recompresses heavy image-based pages at optimized JPEG density for maximum size reduction.",
        },
        {
          question: "Can I extract specific page ranges when splitting a PDF?",
          answer:
            "Yes. Enter individual page numbers or ranges such as 1, 3-5, 8 in the Split / Extract tab to export only those pages into a clean new PDF.",
        },
      ]}
      relatedToolIds={["pdf-editor", "image-resizer", "file-converter"]}
    />
  );
}
