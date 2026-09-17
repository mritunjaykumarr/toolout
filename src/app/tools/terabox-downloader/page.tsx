"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Download, Play, Copy, Check, ExternalLink, Sparkles,
  AlertCircle, ShieldCheck, Zap, RefreshCw, FileText,
  Video, Image as ImageIcon, Archive, FileQuestion, ArrowRight,
  Terminal, Globe, ChevronDown, ChevronUp, HardDrive, CheckCircle2,
  Tv, Film
} from "lucide-react";
import AdSlot from "@/components/AdSlot";
import EmptyState from "@/components/EmptyState";

interface Mirror {
  name: string;
  url: string;
  speed?: string;
}

interface TeraFileResponse {
  success: boolean;
  file_name: string;
  size: string;
  size_bytes: number;
  download_url: string;
  fast_download_url?: string;
  streaming_url?: string;
  thumbnail?: string;
  category: "video" | "image" | "audio" | "archive" | "document" | "other";
  surl: string;
  fs_id?: string;
  mirrors?: Mirror[];
  error?: string;
}

const SAMPLE_TERABOX_URL = "https://1024terabox.com/s/1aB2c3D4e5F6g7H8";

const FAQ_ITEMS = [
  {
    q: "How do I download TeraBox files without installing the mobile or PC app?",
    a: "TeraBox typically prompts users to install desktop or mobile apps for file access. ToolOut provides a convenient web interface by fetching direct CDN streaming and download endpoints for publicly shared links. Simply paste your link above, click 'Get Download Link', and download the file directly from your browser."
  },
  {
    q: "Can I watch TeraBox videos online without downloading the entire file?",
    a: "Yes! If the shared file is a video format (MP4, MKV, WebM, AVI, etc.), ToolOut renders a built-in HTML5 video player right on this page. You can stream, pause, scrub through the video timeline, and view it in full screen without consuming local disk space."
  },
  {
    q: "Which TeraBox mirror domains and URLs are supported?",
    a: "Our converter automatically recognizes all variations of TeraBox share links, including: terabox.com, teraboxapp.com, 1024tera.com, 1024terabox.com, terabox.link, freeterabox.com, 4funbox.com, mirrobox.com, nephobox.com, and terasharelink.com."
  },
  {
    q: "How can I accelerate download speeds using IDM or Aria2?",
    a: "Once your file details are resolved, scroll to the 'Download Accelerator Commands' section. Click 'Copy IDM Link' and open Internet Download Manager (Tasks -> Add new download). Because our direct CDN links support multi-segmented HTTP chunking, IDM can open up to 16-32 parallel connections for maximum speeds."
  },
  {
    q: "Is it safe and legal to use this downloader?",
    a: "Yes. ToolOut does not store your files on any third-party database or server. It acts as an open protocol gateway that resolves publicly shared TeraBox URLs directly into accessible web links. You do not need to register, log in, or provide any account credentials."
  }
];

export default function TeraBoxDownloaderPage() {
  const [inputUrl, setInputUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState("Resolving link...");
  const [result, setResult] = useState<TeraFileResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [showAccelerators, setShowAccelerators] = useState(false);

  // Handle URL resolution
  const handleResolve = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputUrl.trim()) return;

    setIsLoading(true);
    setErrorMessage(null);
    setResult(null);
    setLoadingStatus("Connecting to TeraBox CDN...");

    const statusTimer1 = setTimeout(() => {
      setLoadingStatus("Querying multi-tier mirror proxies...");
    }, 1500);

    const statusTimer2 = setTimeout(() => {
      setLoadingStatus("Extracting direct streaming & download tokens...");
    }, 3500);

    try {
      const res = await fetch("/api/terabox", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: inputUrl.trim() }),
      });

      clearTimeout(statusTimer1);
      clearTimeout(statusTimer2);

      const data: TeraFileResponse = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to resolve link. Please ensure the link is public and accessible.");
      }

      setResult(data);
    } catch (err: unknown) {
      clearTimeout(statusTimer1);
      clearTimeout(statusTimer2);
      const msg = err instanceof Error ? err.message : "An unexpected error occurred while processing the TeraBox link.";
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Clipboard copy handler
  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => {
      setCopiedType(null);
    }, 2500);
  };

  // Paste from clipboard
  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInputUrl(text);
      }
    } catch {
      // Permission denied or not supported
    }
  };

  // Select sample link
  const loadSample = () => {
    setInputUrl(SAMPLE_TERABOX_URL);
    setErrorMessage(null);
  };

  // Render file category icon
  const renderCategoryIcon = (category: string) => {
    switch (category) {
      case "video":
        return <Video className="w-5 h-5 text-purple-400" />;
      case "image":
        return <ImageIcon className="w-5 h-5 text-blue-400" />;
      case "audio":
        return <Film className="w-5 h-5 text-emerald-400" />;
      case "archive":
        return <Archive className="w-5 h-5 text-amber-400" />;
      case "document":
        return <FileText className="w-5 h-5 text-cyan-400" />;
      default:
        return <FileQuestion className="w-5 h-5 text-zinc-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#070708] text-zinc-100 selection:bg-purple-500/30 selection:text-purple-200">
      {/* Background radial gradient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-6xl h-96 bg-gradient-to-b from-purple-600/10 via-blue-600/5 to-transparent pointer-events-none blur-3xl" />

      <main className="relative max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
        {/* Navigation Breadcrumbs */}
        <nav className="flex items-center gap-2 text-xs font-mono text-zinc-400">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <span>/</span>
          <Link href="/#tools" className="hover:text-white transition-colors">Tools</Link>
          <span>/</span>
          <span className="text-zinc-200 font-semibold">TeraBox Downloader &amp; Video Player</span>
        </nav>

        {/* Hero Section */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-semibold tracking-wide uppercase shadow-inner">
            <Zap className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
            <span>High-Speed Direct Link Converter • Play In Browser</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Free TeraBox Downloader &amp; Direct Link Generator
          </h1>

          <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
            Download files and stream videos at uncapped speeds without installing the TeraBox mobile app or desktop software. Paste any TeraBox, 1024Tera, or TeraShare link below.
          </p>

          {/* Value Badges */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs text-zinc-400 font-mono">
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.03] border border-white/10">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Bypass Mandatory App
            </span>
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.03] border border-white/10">
              <Tv className="w-3.5 h-3.5 text-purple-400" />
              In-Browser Video Streaming
            </span>
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.03] border border-white/10">
              <HardDrive className="w-3.5 h-3.5 text-blue-400" />
              IDM &amp; cURL Accelerator
            </span>
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.03] border border-white/10">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              100% Free &amp; Private
            </span>
          </div>
        </div>

        {/* Primary Input Card */}
        <section className="bg-gradient-to-b from-[#141418] to-[#0c0c0f] border border-white/[0.1] rounded-2xl p-4 sm:p-7 shadow-2xl relative overflow-hidden">
          {/* Subtle top edge light */}
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />

          <form onSubmit={handleResolve} className="space-y-4">
            <label htmlFor="terabox-url" className="block text-xs font-semibold text-zinc-300 font-mono uppercase tracking-wider">
              Paste TeraBox Share Link or SURL:
            </label>

            <div className="relative flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <input
                  id="terabox-url"
                  type="text"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  placeholder="e.g. https://terabox.com/s/1xxxx or 1024tera.com/s/1xxxx"
                  disabled={isLoading}
                  className="w-full h-13 pl-4 pr-24 rounded-xl bg-black/60 border border-white/10 text-white placeholder-zinc-500 text-sm font-mono focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all shadow-inner"
                />

                {/* Inline Action Buttons inside input */}
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                  {inputUrl && (
                    <button
                      type="button"
                      onClick={() => setInputUrl("")}
                      className="px-2 py-1 rounded-md bg-white/10 hover:bg-white/15 text-zinc-400 hover:text-white text-xs transition-colors"
                      title="Clear input"
                    >
                      Clear
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handlePaste}
                    className="px-2.5 py-1 rounded-md bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 text-xs font-semibold transition-colors border border-purple-500/30"
                    title="Paste from clipboard"
                  >
                    Paste
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !inputUrl.trim()}
                className="h-13 px-7 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-sm tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-purple-600/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Resolving...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-purple-200" />
                    <span>Get Download Link</span>
                  </>
                )}
              </button>
            </div>

            {/* Helper row: Sample Link & Supported Domains */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-zinc-500 font-mono">
              <div className="flex items-center gap-1.5">
                <span>Supported:</span>
                <span className="text-zinc-400">terabox.com</span>
                <span>•</span>
                <span className="text-zinc-400">1024tera</span>
                <span>•</span>
                <span className="text-zinc-400">terashare</span>
                <span>•</span>
                <span className="text-zinc-400">mirrobox</span>
              </div>

              <button
                type="button"
                onClick={loadSample}
                className="text-purple-400 hover:text-purple-300 underline underline-offset-2 transition-colors cursor-pointer"
              >
                Try sample link
              </button>
            </div>
          </form>

          {/* Loading Progress State */}
          {isLoading && (
            <div className="mt-6 p-4 rounded-xl bg-black/40 border border-purple-500/20 flex items-center gap-3 animate-pulse">
              <RefreshCw className="w-5 h-5 text-purple-400 animate-spin flex-shrink-0" />
              <div className="space-y-1 text-xs font-mono">
                <p className="text-zinc-200 font-semibold">{loadingStatus}</p>
                <p className="text-zinc-500">Querying CDN nodes to bypass TeraBox client restrictions...</p>
              </div>
            </div>
          )}

          {/* Error Message Display */}
          {errorMessage && (
            <div className="mt-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs sm:text-sm space-y-2">
              <div className="flex items-center gap-2 font-semibold">
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span>Notice: Link Resolution Failed</span>
              </div>
              <p className="text-zinc-400 text-xs leading-relaxed">{errorMessage}</p>
              <div className="pt-2 border-t border-rose-500/20 flex flex-wrap items-center gap-3 text-xs">
                <span className="text-zinc-400">Alternative direct web bypass:</span>
                {inputUrl.match(/[a-zA-Z0-9_-]{10,}/) && (
                  <a
                    href={`https://1024terabox.com/s/1${inputUrl.replace(/.*\/s\/(?:1)?/, "").replace(/\?.*/, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-mono flex items-center gap-1 transition-colors"
                  >
                    Open in 1024Tera Web Player
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Empty State when no link has been resolved yet */}
        {!result && !isLoading && !errorMessage && (
          <EmptyState
            icon={Film}
            badge="Streaming & Direct Download"
            title="Results will appear here"
            description="Paste any valid TeraBox share link above to inspect file metadata, stream video directly in your browser, or generate high-speed multi-threaded download links."
            action={
              <button
                type="button"
                onClick={loadSample}
                className="px-3 py-1.5 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/30 text-xs font-mono transition-colors cursor-pointer"
              >
                Try sample link
              </button>
            }
          />
        )}

        {/* Result Card: Video Player & Direct Download Mirrors */}
        {result && (
          <section className="bg-gradient-to-b from-[#141418] to-[#0c0c0f] border border-purple-500/30 rounded-2xl p-5 sm:p-8 shadow-2xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-purple-500/15 border border-purple-500/30">
                  {renderCategoryIcon(result.category)}
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-white max-w-xl truncate" title={result.file_name}>
                    {result.file_name}
                  </h2>
                  <div className="flex items-center gap-3 text-xs font-mono text-zinc-400">
                    <span className="text-emerald-400 font-semibold">{result.size}</span>
                    <span>•</span>
                    <span className="capitalize">{result.category}</span>
                    <span>•</span>
                    <span className="text-zinc-500">ID: {result.surl}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyToClipboard(result.download_url, "main")}
                  className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-xs font-mono text-zinc-300 flex items-center gap-1.5 border border-white/10 transition-colors"
                >
                  {copiedType === "main" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied Link!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* In-Browser Video Player (If Category is Video) */}
            {result.category === "video" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                  <span className="flex items-center gap-1.5 text-purple-300 font-semibold">
                    <Play className="w-3.5 h-3.5 text-purple-400" />
                    In-Browser Video Streaming (No Download Required)
                  </span>
                  <span className="text-zinc-500">HTML5 Web Player</span>
                </div>

                <div className="relative rounded-xl overflow-hidden bg-black border border-white/10 aspect-video shadow-2xl flex items-center justify-center">
                  {result.streaming_url ? (
                    <video
                      controls
                      preload="metadata"
                      poster={result.thumbnail}
                      className="w-full h-full object-contain"
                    >
                      <source src={result.streaming_url} type="video/mp4" />
                      Your browser does not support HTML5 video streaming.
                    </video>
                  ) : (
                    <div className="text-center p-6 space-y-3">
                      <Film className="w-12 h-12 text-zinc-600 mx-auto" />
                      <p className="text-xs text-zinc-400">Stream preview is ready via web mirror.</p>
                      <a
                        href={result.download_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Open In Web Stream Player
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Thumbnail Poster (If Image or Non-Video Thumbnail Available) */}
            {result.category === "image" && result.thumbnail && (
              <div className="rounded-xl overflow-hidden bg-black/50 border border-white/10 max-h-96 flex items-center justify-center p-2">
                <img
                  src={result.thumbnail}
                  alt={result.file_name}
                  className="max-h-80 object-contain rounded-lg"
                />
              </div>
            )}

            {/* Primary Download Actions */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={result.download_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 h-12 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>Direct Fast Download (No App)</span>
                </a>

                {result.fast_download_url && result.fast_download_url !== result.download_url && (
                  <a
                    href={result.fast_download_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-12 px-6 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm flex items-center justify-center gap-2 border border-white/10 transition-colors"
                  >
                    <Zap className="w-4 h-4 text-amber-400" />
                    <span>High-Speed Mirror</span>
                  </a>
                )}
              </div>

              {/* Mirror Links */}
              {result.mirrors && result.mirrors.length > 0 && (
                <div className="pt-3 border-t border-white/[0.08] space-y-2">
                  <span className="text-xs font-mono text-zinc-400 block">Available CDN Mirrors &amp; Streaming Portals:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {result.mirrors.map((mirror, idx) => (
                      <a
                        key={idx}
                        href={mirror.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2.5 rounded-lg bg-black/40 hover:bg-black/60 border border-white/10 flex items-center justify-between text-xs transition-colors group"
                      >
                        <div className="flex items-center gap-2">
                          <Globe className="w-3.5 h-3.5 text-zinc-400 group-hover:text-purple-400 transition-colors" />
                          <span className="text-zinc-300 font-medium">{mirror.name}</span>
                        </div>
                        <div className="flex items-center gap-1.5 font-mono text-[10px]">
                          {mirror.speed && (
                            <span className="text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                              {mirror.speed}
                            </span>
                          )}
                          <ExternalLink className="w-3 h-3 text-zinc-500" />
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Accelerator & IDM / cURL Command Generator */}
            <div className="pt-2 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setShowAccelerators(!showAccelerators)}
                className="w-full flex items-center justify-between py-2 text-xs font-mono text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5 text-purple-400" />
                  <span>Download Accelerator Commands (IDM, Aria2, cURL)</span>
                </span>
                {showAccelerators ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showAccelerators && (
                <div className="mt-3 p-4 rounded-xl bg-black/60 border border-white/10 space-y-4 font-mono text-xs">
                  {/* IDM URL */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-zinc-400">
                      <span>Internet Download Manager (IDM) URL:</span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(result.download_url, "idm")}
                        className="text-purple-400 hover:text-purple-300 flex items-center gap-1"
                      >
                        {copiedType === "idm" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedType === "idm" ? "Copied!" : "Copy"}</span>
                      </button>
                    </div>
                    <p className="p-2 rounded bg-black/70 border border-white/10 text-zinc-300 truncate select-all">
                      {result.download_url}
                    </p>
                  </div>

                  {/* cURL Command */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-zinc-400">
                      <span>cURL Command (Terminal):</span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(`curl -L -o "${result.file_name}" "${result.download_url}"`, "curl")}
                        className="text-purple-400 hover:text-purple-300 flex items-center gap-1"
                      >
                        {copiedType === "curl" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedType === "curl" ? "Copied!" : "Copy"}</span>
                      </button>
                    </div>
                    <pre className="p-2 rounded bg-black/70 border border-white/10 text-emerald-400 overflow-x-auto select-all">
                      curl -L -o &quot;{result.file_name}&quot; &quot;{result.download_url}&quot;
                    </pre>
                  </div>

                  {/* Aria2 Command */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-zinc-400">
                      <span>Aria2 Multi-Connection Command (16 Threads):</span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(`aria2c -s 16 -x 16 -o "${result.file_name}" "${result.download_url}"`, "aria2")}
                        className="text-purple-400 hover:text-purple-300 flex items-center gap-1"
                      >
                        {copiedType === "aria2" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedType === "aria2" ? "Copied!" : "Copy"}</span>
                      </button>
                    </div>
                    <pre className="p-2 rounded bg-black/70 border border-white/10 text-cyan-400 overflow-x-auto select-all">
                      aria2c -s 16 -x 16 -o &quot;{result.file_name}&quot; &quot;{result.download_url}&quot;
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Mid-page Ad Slot */}
        <AdSlot id="terabox-mid-unit" slotId="terabox-slot-1" />

        {/* Feature Grid: Why ToolOut TeraBox Converter? */}
        <section className="space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Why Use ToolOut TeraBox Downloader?
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl mx-auto">
              Engineered to remove all hurdles between you and your files with 100% privacy and zero software installations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-5 rounded-2xl bg-[#111114] border border-white/[0.08] space-y-3">
              <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-sm">Bypass App Installation</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                TeraBox requires desktop software or a 100MB+ mobile app to download files larger than a few megabytes. ToolOut extracts raw HTTP CDN links so you download directly from your browser.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#111114] border border-white/[0.08] space-y-3">
              <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <Tv className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-sm">Stream Videos Instantly</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Why download a 2GB movie just to watch 5 minutes of it? Our built-in HTML5 player streams MP4, MKV, and WebM videos on iPhone, Android, Mac, and Windows with zero buffer.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#111114] border border-white/[0.08] space-y-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <HardDrive className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-sm">Multi-Threaded IDM Support</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Copy direct download links into Internet Download Manager (IDM), Free Download Manager (FDM), or Aria2 to split files into 16 simultaneous streams for up to 10x faster downloads.
              </p>
            </div>
          </div>
        </section>

        {/* Step by Step Guide */}
        <section className="bg-[#111114] border border-white/[0.08] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-bold text-white">
              How to Download TeraBox Links (Step-by-Step)
            </h2>
            <p className="text-xs text-zinc-400 font-mono">
              Simple 3-step process to download any TeraBox file in seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2">
              <div className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 font-mono text-xs font-bold flex items-center justify-center">
                1
              </div>
              <h4 className="text-xs font-bold text-white">Copy Share Link</h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Copy the full TeraBox link from Telegram, WhatsApp, forums, or your browser address bar.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2">
              <div className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 font-mono text-xs font-bold flex items-center justify-center">
                2
              </div>
              <h4 className="text-xs font-bold text-white">Convert in ToolOut</h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Paste the URL in our converter box above and click &quot;Get Download Link&quot; to fetch CDN links.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2">
              <div className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 font-mono text-xs font-bold flex items-center justify-center">
                3
              </div>
              <h4 className="text-xs font-bold text-white">Download or Stream</h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Click &quot;Direct Fast Download&quot; to save the file or click play to watch the video directly in your browser.
              </p>
            </div>
          </div>
        </section>

        {/* Interactive FAQ Section */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-white tracking-tight">
              Frequently Asked Questions (FAQ)
            </h2>
            <p className="text-xs text-zinc-400">
              Everything you need to know about TeraBox link conversion, security, and streaming.
            </p>
          </div>

          <div className="space-y-2">
            {FAQ_ITEMS.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={index}
                  className="rounded-xl border border-white/[0.08] bg-[#111114] overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full flex items-center justify-between p-4 text-left font-semibold text-xs sm:text-sm text-zinc-200 hover:text-white transition-colors"
                  >
                    <span>{faq.q}</span>
                    <span className="ml-4 text-zinc-400 flex-shrink-0">
                      {isOpen ? <ChevronUp className="w-4 h-4 text-purple-400" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 text-xs text-zinc-400 leading-relaxed border-t border-white/[0.04]">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Legal & DMCA Compliance Notice */}
        <section className="p-4 rounded-xl border border-white/[0.08] bg-white/[0.02] text-xs text-zinc-400 space-y-2">
          <div className="flex items-center gap-2 text-zinc-200 font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Fair Use &amp; Intellectual Property Notice</span>
          </div>
          <p className="leading-relaxed">
            ToolOut is a neutral web gateway designed exclusively for accessing user-owned or authorized, publicly shared media files. ToolOut does not host, store, catalog, or redistribute files or copyrighted media on any servers. All streaming and download requests connect directly to content provider endpoints. Users are responsible for complying with the terms of service of the content host and all applicable copyright laws. For DMCA notices or inquiries, please contact <a href="mailto:security@toolout.online" className="text-zinc-200 underline">security@toolout.online</a>.
          </p>
        </section>

        {/* Explore More Tools Footer Callout */}
        <section className="p-6 rounded-2xl bg-gradient-to-r from-purple-950/40 via-blue-950/20 to-black border border-purple-500/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="space-y-1">
            <h3 className="font-bold text-white text-sm">Explore More Free Tools on ToolOut</h3>
            <p className="text-xs text-zinc-400">
              Custom QR Code Studio, PDF Document Editor, ATS Resume Builder, and more with zero server uploads.
            </p>
          </div>
          <Link
            href="/#tools"
            className="px-5 py-2.5 rounded-xl bg-white text-black font-bold text-xs hover:bg-zinc-200 transition-colors flex items-center gap-1.5 flex-shrink-0"
          >
            <span>Browse All Tools</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </section>
      </main>
    </div>
  );
}
