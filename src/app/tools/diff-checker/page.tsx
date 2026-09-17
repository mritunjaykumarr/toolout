"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft, ArrowLeftRight, Copy, Check, Trash2,
  Sparkles, SlidersHorizontal, SplitSquareVertical,
  AlignJustify, FileText, CheckCircle2
} from "lucide-react";
import AdSlot from "@/components/AdSlot";
import EmptyState from "@/components/EmptyState";

interface DiffLine {
  type: "added" | "removed" | "unchanged";
  leftNum?: number;
  rightNum?: number;
  content: string;
}

export default function DiffCheckerPage() {
  const [originalText, setOriginalText] = useState(`function calculatePricing(basePrice, taxRate) {
  const tax = basePrice * taxRate;
  const total = basePrice + tax;
  console.log("Total computed: " + total);
  return total;
}`);

  const [modifiedText, setModifiedText] = useState(`function calculatePricing(basePrice, taxRate, discount = 0) {
  const subtotal = Math.max(0, basePrice - discount);
  const tax = subtotal * taxRate;
  const total = subtotal + tax;
  console.info("Pricing calculation completed:", { subtotal, tax, total });
  return total;
}`);

  const [viewMode, setViewMode] = useState<"split" | "unified">("split");
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [copied, setCopied] = useState(false);

  // Compute Line Diff using LCS algorithm
  const diffResult = useMemo(() => {
    const origLines = originalText.split("\n");
    const modLines = modifiedText.split("\n");

    const norm = (line: string) => {
      let l = line;
      if (ignoreWhitespace) l = l.trim().replace(/\s+/g, " ");
      if (ignoreCase) l = l.toLowerCase();
      return l;
    };

    const n = origLines.length;
    const m = modLines.length;

    // LCS DP Table
    const dp: number[][] = Array.from({ length: n + 1 }, () =>
      new Array(m + 1).fill(0)
    );

    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        if (norm(origLines[i - 1]) === norm(modLines[j - 1])) {
          dp[i][j] = dp[i - 1][j - 1] + 1;
        } else {
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
      }
    }

    // Backtrack to extract diff
    const result: DiffLine[] = [];
    let i = n;
    let j = m;

    while (i > 0 || j > 0) {
      if (
        i > 0 &&
        j > 0 &&
        norm(origLines[i - 1]) === norm(modLines[j - 1])
      ) {
        result.unshift({
          type: "unchanged",
          leftNum: i,
          rightNum: j,
          content: modLines[j - 1],
        });
        i--;
        j--;
      } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
        result.unshift({
          type: "added",
          rightNum: j,
          content: modLines[j - 1],
        });
        j--;
      } else if (i > 0 && (j === 0 || dp[i][j - 1] < dp[i - 1][j])) {
        result.unshift({
          type: "removed",
          leftNum: i,
          content: origLines[i - 1],
        });
        i--;
      }
    }

    const additions = result.filter((r) => r.type === "added").length;
    const deletions = result.filter((r) => r.type === "removed").length;

    return { lines: result, additions, deletions };
  }, [originalText, modifiedText, ignoreWhitespace, ignoreCase]);

  const handleSwap = () => {
    const temp = originalText;
    setOriginalText(modifiedText);
    setModifiedText(temp);
  };

  const handleClear = () => {
    setOriginalText("");
    setModifiedText("");
  };

  const copyDiffSummary = () => {
    const summary = diffResult.lines
      .map((l) => {
        const prefix = l.type === "added" ? "+ " : l.type === "removed" ? "- " : "  ";
        return prefix + l.content;
      })
      .join("\n");
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="tool-screen">
      <AdSlot id="toolout-diff-top" format="horizontal" />

      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">Diff Checker & Text Compare</span>
      </div>

      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-indigo-500/10 text-indigo-400 text-xs font-medium mb-3 border border-indigo-500/20">
          <SplitSquareVertical className="w-3.5 h-3.5" />
          <span>Visual Code & Text Comparator</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          Online Diff Checker & Text Comparator
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl">
          Instantly compare two texts or code files side-by-side. Highlight deletions, additions,
          and edits in real-time with zero server uploads.
        </p>
      </div>

      {/* Comparison Input Boxes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        {/* Original Text Area */}
        <div className="bg-zinc-900/60 border border-white/10 rounded-xl overflow-hidden flex flex-col">
          <div className="bg-zinc-950/80 border-b border-white/10 px-4 py-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-rose-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Original (Before)
            </span>
            <span className="text-zinc-500 text-[11px] font-mono">
              {originalText.split("\n").length} lines
            </span>
          </div>
          <textarea
            value={originalText}
            onChange={(e) => setOriginalText(e.target.value)}
            placeholder="Paste original source text here..."
            className="w-full h-56 p-3.5 bg-transparent text-zinc-100 placeholder-zinc-600 focus:outline-none font-mono text-xs leading-relaxed resize-y"
          />
        </div>

        {/* Modified Text Area */}
        <div className="bg-zinc-900/60 border border-white/10 rounded-xl overflow-hidden flex flex-col">
          <div className="bg-zinc-950/80 border-b border-white/10 px-4 py-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Modified (After)
            </span>
            <span className="text-zinc-500 text-[11px] font-mono">
              {modifiedText.split("\n").length} lines
            </span>
          </div>
          <textarea
            value={modifiedText}
            onChange={(e) => setModifiedText(e.target.value)}
            placeholder="Paste modified or updated text here..."
            className="w-full h-56 p-3.5 bg-transparent text-zinc-100 placeholder-zinc-600 focus:outline-none font-mono text-xs leading-relaxed resize-y"
          />
        </div>
      </div>

      {/* Control Bar */}
      <div className="bg-zinc-900/70 border border-white/10 rounded-xl p-3.5 mb-6 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Left: Toggles & Swap */}
        <div className="flex items-center gap-4 flex-wrap">
          <button
            onClick={handleSwap}
            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 flex items-center gap-1.5 border border-white/10 transition"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-indigo-400" />
            <span>Swap Texts</span>
          </button>

          <label className="flex items-center gap-2 cursor-pointer text-zinc-300">
            <input
              type="checkbox"
              checked={ignoreWhitespace}
              onChange={(e) => setIgnoreWhitespace(e.target.checked)}
              className="rounded border-white/20 bg-zinc-950 text-indigo-500 focus:ring-0"
            />
            <span>Ignore Whitespace</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-zinc-300">
            <input
              type="checkbox"
              checked={ignoreCase}
              onChange={(e) => setIgnoreCase(e.target.checked)}
              className="rounded border-white/20 bg-zinc-950 text-indigo-500 focus:ring-0"
            />
            <span>Ignore Case</span>
          </label>
        </div>

        {/* Center: Additions/Deletions Counter */}
        <div className="flex items-center gap-3">
          <span className="px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 font-mono font-semibold text-xs border border-emerald-500/20">
            +{diffResult.additions} added
          </span>
          <span className="px-2.5 py-1 rounded bg-rose-500/10 text-rose-400 font-mono font-semibold text-xs border border-rose-500/20">
            -{diffResult.deletions} removed
          </span>
        </div>

        {/* Right: View Mode & Copy */}
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg bg-zinc-950 p-1 border border-white/10">
            <button
              onClick={() => setViewMode("split")}
              className={`px-2.5 py-1 rounded text-xs font-medium transition ${
                viewMode === "split"
                  ? "bg-indigo-500 text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Split View
            </button>
            <button
              onClick={() => setViewMode("unified")}
              className={`px-2.5 py-1 rounded text-xs font-medium transition ${
                viewMode === "unified"
                  ? "bg-indigo-500 text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Unified View
            </button>
          </div>

          <button
            onClick={copyDiffSummary}
            className="px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "Copied" : "Copy Diff"}</span>
          </button>

          <button
            onClick={handleClear}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 transition"
            title="Clear all"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Visual Diff Output Canvas */}
      <div className="bg-zinc-900/80 border border-white/10 rounded-xl overflow-hidden font-mono text-xs mb-12 shadow-2xl">
        <div className="bg-zinc-950 border-b border-white/10 px-4 py-2 flex items-center justify-between text-zinc-400">
          <span className="font-semibold uppercase tracking-wider text-[11px]">
            {viewMode === "split" ? "Side-by-Side Diff View" : "Unified Patch View"}
          </span>
          <span className="text-[11px] text-zinc-500 font-mono">
            {diffResult.lines.length} total rows
          </span>
        </div>

        {diffResult.lines.length > 0 ? (
          <div className="overflow-x-auto max-h-[600px] overflow-y-auto divide-y divide-white/[0.04]">
            {diffResult.lines.map((line, idx) => {
              const isAdd = line.type === "added";
              const isRem = line.type === "removed";
              const bgClass = isAdd
                ? "bg-emerald-950/30 text-emerald-200"
                : isRem
                ? "bg-rose-950/30 text-rose-200"
                : "text-zinc-300 hover:bg-white/[0.02]";

              return (
                <div key={idx} className={`flex items-start ${bgClass} py-1 px-2`}>
                  {/* Line Numbers */}
                  <span className="w-10 shrink-0 text-right pr-3 select-none text-zinc-600 font-mono text-[11px]">
                    {line.leftNum ?? ""}
                  </span>
                  <span className="w-10 shrink-0 text-right pr-3 select-none text-zinc-600 font-mono text-[11px]">
                    {line.rightNum ?? ""}
                  </span>

                  {/* Sign Indicator */}
                  <span
                    className={`w-6 shrink-0 text-center select-none font-bold ${
                      isAdd
                        ? "text-emerald-400"
                        : isRem
                        ? "text-rose-400"
                        : "text-zinc-600"
                    }`}
                  >
                    {isAdd ? "+" : isRem ? "-" : " "}
                  </span>

                  {/* Code Line Content */}
                  <pre className="flex-1 whitespace-pre-wrap break-all font-mono leading-relaxed pl-1">
                    {line.content || " "}
                  </pre>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8">
            <EmptyState
              icon={SplitSquareVertical}
              badge="Side-by-Side Diff"
              title="No differences to display"
              description="Enter or paste original text on the left and modified text on the right to compute line-by-line differences."
            />
          </div>
        )}
      </div>

      {/* SEO FAQ Section */}
      <div className="border-t border-white/10 pt-10 mt-10">
        <h2 className="text-xl font-bold text-white mb-6">Frequently Asked Questions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div className="bg-zinc-900/40 border border-white/5 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-2">How does this online diff checker work?</h3>
            <p className="text-zinc-400 leading-relaxed text-xs">
              ToolOut computes differences in real-time using the Longest Common Subsequence (LCS) dynamic programming algorithm directly in your browser. Green lines indicate newly inserted code, while red lines represent deleted segments.
            </p>
          </div>
          <div className="bg-zinc-900/40 border border-white/5 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-2">Can I compare proprietary or secret code safely?</h3>
            <p className="text-zinc-400 leading-relaxed text-xs">
              Yes, absolutely. Unlike other online diff checkers that send your code to remote servers, ToolOut performs all text comparisons 100% locally in your browser memory. Your intellectual property never leaves your device.
            </p>
          </div>
        </div>
      </div>

      <AdSlot id="toolout-diff-bottom" format="horizontal" />
    </div>
  );
}
