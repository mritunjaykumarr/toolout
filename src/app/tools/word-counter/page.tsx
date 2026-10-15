"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft, Copy, Check, Trash2, Download,
  Upload, Clock, FileText, BarChart2,
  Sparkles, AlignLeft, BookOpen, Volume2
} from "lucide-react";
import AdSlot from "@/components/AdSlot";
import { countWords } from "@/lib/wordCount";
import { trackToolEvent } from "@/lib/toolAnalytics";

export default function WordCounterPage() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const [fileError, setFileError] = useState("");
  const measured = useRef(false);
  const opened = useRef(false);
  useEffect(() => {
    if (!opened.current) { trackToolEvent("tool_opened", "word-counter"); opened.current = true; }
    if (countWords(text) > 0 && !measured.current) { trackToolEvent("tool_processing_completed", "word-counter"); measured.current = true; }
  }, [text]);

  // Statistics calculation
  const stats = useMemo(() => {
    const trimmed = text.trim();
    if (!trimmed) {
      return {
        words: 0,
        charsWithSpaces: 0,
        charsNoSpaces: 0,
        sentences: 0,
        paragraphs: 0,
        readingTimeMinutes: 0,
        speakingTimeMinutes: 0,
        lines: 0,
        avgWordLength: 0,
      };
    }

    const words = countWords(trimmed);
    const charsWithSpaces = text.length;
    const charsNoSpaces = text.replace(/\s+/g, "").length;
    
    // Sentence match: periods, exclamations, question marks followed by space or end
    const sentences = (text.match(/[^.!?]+[.!?]+(\s|$)/g) || []).length || (words > 0 ? 1 : 0);
    
    // Paragraphs: blocks separated by double newlines
    const paragraphs = text.split(/\n+/).filter((p) => p.trim().length > 0).length;
    const lines = text.split("\n").length;

    // Reading time: ~200 words per minute; Speaking time: ~130 wpm
    const readingTimeMinutes = Math.ceil(words / 200);
    const speakingTimeMinutes = Math.ceil(words / 130);
    const avgWordLength = words > 0 ? +(charsNoSpaces / words).toFixed(1) : 0;

    return {
      words,
      charsWithSpaces,
      charsNoSpaces,
      sentences,
      paragraphs,
      readingTimeMinutes,
      speakingTimeMinutes,
      lines,
      avgWordLength,
    };
  }, [text]);

  // Keyword Density (exclude basic English stop words)
  const topKeywords = useMemo(() => {
    if (!text.trim()) return [];
    const stopWords = new Set([
      "the", "be", "to", "of", "and", "a", "in", "that", "have", "i",
      "it", "for", "not", "on", "with", "he", "as", "you", "do", "at",
      "this", "but", "his", "by", "from", "they", "we", "say", "her", "she",
      "or", "an", "will", "my", "one", "all", "would", "there", "their", "what",
      "so", "up", "out", "if", "about", "who", "get", "which", "go", "me"
    ]);

    const words = (text.toLowerCase().match(/\b[a-z0-9_-]{2,}\b/g) || [])
      .filter((w) => !stopWords.has(w));

    const totalWords = words.length;
    if (totalWords === 0) return [];

    const counts: Record<string, number> = {};
    for (const word of words) {
      counts[word] = (counts[word] || 0) + 1;
    }

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([word, count]) => ({
        word,
        count,
        percentage: ((count / totalWords) * 100).toFixed(1),
      }));
  }, [text]);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setFileError("");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setFileError("Copy failed. Select the text and copy it manually.");
    }
  };

  const handleClear = () => {
    setText("");
  };

  const handleDownload = () => {
    if (!text) return;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `toolout-document-${Date.now()}.txt`;
    a.click();
    trackToolEvent("output_downloaded", "word-counter");
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".txt") || file.size > 2 * 1024 * 1024) { setFileError("Choose a plain-text .txt file up to 2 MB."); trackToolEvent("tool_processing_failed", "word-counter"); return; }
    setFileError("");
    trackToolEvent("file_upload_started", "word-counter");
    const reader = new FileReader();
    reader.onload = (event) => {
      setText(String(event.target?.result || ""));
    };
    reader.onerror = () => { setFileError("This text file could not be read. Try another file."); trackToolEvent("tool_processing_failed", "word-counter"); };
    reader.readAsText(file);
  };

  const transformCase = (type: "upper" | "lower" | "title" | "sentence" | "clean") => {
    if (!text) return;
    switch (type) {
      case "upper":
        setText(text.toUpperCase());
        break;
      case "lower":
        setText(text.toLowerCase());
        break;
      case "title":
        setText(
          text.replace(
            /\w\S*/g,
            (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
          )
        );
        break;
      case "sentence":
        setText(
          text.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase())
        );
        break;
      case "clean":
        setText(text.replace(/[ \t]+/g, " ").replace(/\n\s*\n/g, "\n\n").trim());
        break;
    }
  };

  return (
    <div className="tool-screen">
      {fileError && <p role="alert" className="mb-4 text-red-600 dark:text-red-300">{fileError}</p>}
      <AdSlot id="toolout-word-counter-top" format="horizontal" />

      {/* Breadcrumb Navigation */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">Word & Text Counter</span>
      </div>

      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-500/10 text-emerald-400 text-xs font-medium mb-3 border border-emerald-500/20">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Free Real-Time Text Analytics</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          Online Word Counter & Text Studio
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl">
          Instantly calculate words, characters, sentences, reading duration, and keyword density.
          100% private in-browser analysis — your text is never transmitted to any server.
        </p>
      </div>

      {/* Real-time KPI Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        <div className="bg-zinc-900/70 border border-white/10 rounded-xl p-4 flex flex-col items-center justify-center text-center">
          <span className="text-xs text-zinc-400 font-medium uppercase tracking-wider mb-1">Words</span>
          <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{stats.words.toLocaleString()}</span>
        </div>

        <div className="bg-zinc-900/70 border border-white/10 rounded-xl p-4 flex flex-col items-center justify-center text-center">
          <span className="text-xs text-zinc-400 font-medium uppercase tracking-wider mb-1">Characters</span>
          <span className="text-2xl sm:text-3xl font-extrabold text-emerald-400 tracking-tight">{stats.charsWithSpaces.toLocaleString()}</span>
          <span className="text-[10px] text-zinc-500 mt-0.5">{stats.charsNoSpaces} without spaces</span>
        </div>

        <div className="bg-zinc-900/70 border border-white/10 rounded-xl p-4 flex flex-col items-center justify-center text-center">
          <span className="text-xs text-zinc-400 font-medium uppercase tracking-wider mb-1">Sentences</span>
          <span className="text-2xl sm:text-3xl font-extrabold text-indigo-400 tracking-tight">{stats.sentences.toLocaleString()}</span>
        </div>

        <div className="bg-zinc-900/70 border border-white/10 rounded-xl p-4 flex flex-col items-center justify-center text-center">
          <span className="text-xs text-zinc-400 font-medium uppercase tracking-wider mb-1">Paragraphs</span>
          <span className="text-2xl sm:text-3xl font-extrabold text-cyan-400 tracking-tight">{stats.paragraphs.toLocaleString()}</span>
          <span className="text-[10px] text-zinc-500 mt-0.5">{stats.lines} lines</span>
        </div>

        <div className="bg-zinc-900/70 border border-white/10 rounded-xl p-4 flex flex-col items-center justify-center text-center">
          <div className="flex items-center gap-1 text-xs text-zinc-400 font-medium uppercase tracking-wider mb-1">
            <BookOpen className="w-3 h-3 text-amber-400" />
            <span>Reading</span>
          </div>
          <span className="text-2xl sm:text-3xl font-extrabold text-amber-400 tracking-tight">
            {stats.readingTimeMinutes} <span className="text-xs font-normal text-zinc-400">min</span>
          </span>
          <span className="text-[10px] text-zinc-500 mt-0.5">@ 200 WPM</span>
        </div>

        <div className="bg-zinc-900/70 border border-white/10 rounded-xl p-4 flex flex-col items-center justify-center text-center">
          <div className="flex items-center gap-1 text-xs text-zinc-400 font-medium uppercase tracking-wider mb-1">
            <Volume2 className="w-3 h-3 text-purple-400" />
            <span>Speaking</span>
          </div>
          <span className="text-2xl sm:text-3xl font-extrabold text-purple-400 tracking-tight">
            {stats.speakingTimeMinutes} <span className="text-xs font-normal text-zinc-400">min</span>
          </span>
          <span className="text-[10px] text-zinc-500 mt-0.5">@ 130 WPM</span>
        </div>
      </div>

      {/* Editor & Sidebar Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-12">
        {/* Main Text Input Area */}
        <div className="lg:col-span-3 flex flex-col gap-3">
          <div className="bg-zinc-900/60 border border-white/10 rounded-xl overflow-hidden flex flex-col">
            {/* Quick Action Toolbar */}
            <div className="bg-zinc-950/80 border-b border-white/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-zinc-500 font-medium mr-1">Case:</span>
                <button
                  onClick={() => transformCase("upper")}
                  className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-zinc-300 font-mono text-xs transition"
                >
                  UPPER
                </button>
                <button
                  onClick={() => transformCase("lower")}
                  className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-zinc-300 font-mono text-xs transition"
                >
                  lower
                </button>
                <button
                  onClick={() => transformCase("title")}
                  className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-zinc-300 font-mono text-xs transition"
                >
                  Title Case
                </button>
                <button
                  onClick={() => transformCase("sentence")}
                  className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-zinc-300 font-mono text-xs transition"
                >
                  Sentence case
                </button>
                <button
                  onClick={() => transformCase("clean")}
                  className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-zinc-300 transition"
                  title="Remove extra whitespace & redundant lines"
                >
                  Clean Spaces
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <label className="cursor-pointer px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-zinc-300 flex items-center gap-1 transition">
                  <Upload className="w-3 h-3" />
                  <span>Upload .txt</span>
                  <input
                    type="file"
                    accept=".txt,.md,.text"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                <button
                  onClick={handleDownload}
                  disabled={!text}
                  className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-zinc-300 disabled:opacity-30 flex items-center gap-1 transition"
                  title="Download as text file"
                >
                  <Download className="w-3 h-3" />
                  <span>Download</span>
                </button>

                <button
                  onClick={handleCopy}
                  disabled={!text}
                  className="px-2.5 py-1 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 disabled:opacity-30 flex items-center gap-1 transition"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>

                <button
                  onClick={handleClear}
                  disabled={!text}
                  className="px-2.5 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 disabled:opacity-30 flex items-center gap-1 transition"
                  title="Clear editor"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            {/* Textarea */}
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste or type your text here to begin instant real-time analysis..."
              className="w-full h-96 p-4 bg-transparent text-zinc-100 placeholder-zinc-600 focus:outline-none resize-y font-sans text-sm leading-relaxed"
            />
          </div>
        </div>

        {/* Keyword Density & Quick Specs */}
        <div className="flex flex-col gap-4">
          <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-white mb-3">
              <BarChart2 className="w-4 h-4 text-emerald-400" />
              <span>Top Keyword Frequency</span>
            </div>

            {topKeywords.length === 0 ? (
              <p className="text-xs text-zinc-500 italic py-4 text-center">
                Type text to reveal keyword density and phrase frequency.
              </p>
            ) : (
              <div className="space-y-2.5">
                {topKeywords.map((item) => (
                  <div key={item.word} className="flex items-center justify-between text-xs">
                    <span className="text-zinc-300 font-mono truncate max-w-[120px]">{item.word}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-400 text-[11px]">{item.count}×</span>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-mono">
                        {item.percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-4 text-xs space-y-2 text-zinc-400">
            <div className="flex items-center justify-between border-b border-white/5 pb-1.5">
              <span>Avg. Word Length:</span>
              <span className="text-zinc-200 font-mono">{stats.avgWordLength} chars</span>
            </div>
            <div className="flex items-center justify-between border-b border-white/5 pb-1.5">
              <span>Total Lines:</span>
              <span className="text-zinc-200 font-mono">{stats.lines}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Privacy Guarantee:</span>
              <span className="text-emerald-400 font-medium">100% Client-Side</span>
            </div>
          </div>
        </div>
      </div>

      {/* SEO FAQ Section */}
      <div className="border-t border-white/10 pt-10 mt-10">
        <h2 className="text-xl font-bold text-white mb-6">Frequently Asked Questions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div className="bg-zinc-900/40 border border-white/5 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-2">How is word count and reading time calculated?</h3>
            <p className="text-zinc-400 leading-relaxed text-xs">
              Word count is calculated by parsing word boundaries across alphanumeric sequences. Reading time is estimated based on the standard average reading speed of 200 words per minute (WPM), while speaking time uses 130 WPM.
            </p>
          </div>
          <div className="bg-zinc-900/40 border border-white/5 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-2">Is my text stored or uploaded to any server?</h3>
            <p className="text-zinc-400 leading-relaxed text-xs">
              Never. ToolOut runs completely within your web browser using client-side JavaScript. None of your writing, essays, or confidential business documents are ever transmitted over the network.
            </p>
          </div>
        </div>
      </div>

      <AdSlot id="toolout-word-counter-bottom" format="horizontal" />
    </div>
  );
}
