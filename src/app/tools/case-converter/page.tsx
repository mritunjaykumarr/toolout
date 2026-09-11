"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft, Copy, Check, Trash2, Download,
  Sparkles, RefreshCw, Type, FileCode, CheckCircle2
} from "lucide-react";
import AdSlot from "@/components/AdSlot";

export default function CaseConverterPage() {
  const [text, setText] = useState(
    "toolout offers privacy-first, zero-server developer and text tools. convert your case instantly!"
  );
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? (trimmed.match(/\b[^\s]+\b/g) || []).length : 0;
    const chars = text.length;
    const lines = trimmed ? text.split("\n").length : 0;
    return { words, chars, lines };
  }, [text]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const copyToClipboard = () => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    showToast("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  // Conversions
  const toSentenceCase = () => {
    const res = text
      .toLowerCase()
      .replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase());
    setText(res);
    showToast("Converted to Sentence case");
  };

  const toLowerCase = () => {
    setText(text.toLowerCase());
    showToast("Converted to lowercase");
  };

  const toUpperCase = () => {
    setText(text.toUpperCase());
    showToast("Converted to UPPERCASE");
  };

  const toTitleCase = () => {
    const minorWords = new Set(["a", "an", "the", "and", "but", "or", "for", "nor", "on", "at", "to", "from", "by", "over", "of", "in"]);
    const res = text
      .toLowerCase()
      .split("\n")
      .map((line) =>
        line
          .split(" ")
          .map((word, idx) => {
            if (idx === 0 || !minorWords.has(word)) {
              return word.charAt(0).toUpperCase() + word.slice(1);
            }
            return word;
          })
          .join(" ")
      )
      .join("\n");
    setText(res);
    showToast("Converted to Title Case");
  };

  const toAlternatingCase = () => {
    let flag = true;
    const res = text
      .split("")
      .map((c) => {
        if (/[a-zA-Z]/.test(c)) {
          const char = flag ? c.toLowerCase() : c.toUpperCase();
          flag = !flag;
          return char;
        }
        return c;
      })
      .join("");
    setText(res);
    showToast("Converted to aLtErNaTiNg cAsE");
  };

  const getCleanTokens = (str: string): string[] => {
    return str
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/[_\-./\\]+/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  };

  const toCamelCase = () => {
    const lines = text.split("\n");
    const res = lines
      .map((line) => {
        const tokens = getCleanTokens(line);
        if (tokens.length === 0) return "";
        return tokens
          .map((t, idx) =>
            idx === 0
              ? t.toLowerCase()
              : t.charAt(0).toUpperCase() + t.slice(1).toLowerCase()
          )
          .join("");
      })
      .join("\n");
    setText(res);
    showToast("Converted to camelCase");
  };

  const toPascalCase = () => {
    const lines = text.split("\n");
    const res = lines
      .map((line) => {
        const tokens = getCleanTokens(line);
        return tokens
          .map((t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase())
          .join("");
      })
      .join("\n");
    setText(res);
    showToast("Converted to PascalCase");
  };

  const toSnakeCase = () => {
    const lines = text.split("\n");
    const res = lines
      .map((line) => getCleanTokens(line).map((t) => t.toLowerCase()).join("_"))
      .join("\n");
    setText(res);
    showToast("Converted to snake_case");
  };

  const toKebabCase = () => {
    const lines = text.split("\n");
    const res = lines
      .map((line) => getCleanTokens(line).map((t) => t.toLowerCase()).join("-"))
      .join("\n");
    setText(res);
    showToast("Converted to kebab-case");
  };

  const toConstantCase = () => {
    const lines = text.split("\n");
    const res = lines
      .map((line) => getCleanTokens(line).map((t) => t.toUpperCase()).join("_"))
      .join("\n");
    setText(res);
    showToast("Converted to CONSTANT_CASE");
  };

  const toDotCase = () => {
    const lines = text.split("\n");
    const res = lines
      .map((line) => getCleanTokens(line).map((t) => t.toLowerCase()).join("."))
      .join("\n");
    setText(res);
    showToast("Converted to dot.case");
  };

  const reverseText = () => {
    setText(text.split("").reverse().join(""));
    showToast("Reversed character order");
  };

  const stripExtraSpaces = () => {
    const res = text
      .split("\n")
      .map((line) => line.replace(/[ \t]+/g, " ").trim())
      .filter((line, i, arr) => line !== "" || (arr[i - 1] && arr[i - 1] !== ""))
      .join("\n");
    setText(res);
    showToast("Removed redundant whitespaces");
  };

  const handleDownload = () => {
    if (!text) return;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `toolout-converted-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <AdSlot id="toolout-case-top" format="horizontal" />

      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">Case Converter</span>
      </div>

      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-rose-500/10 text-rose-400 text-xs font-medium mb-3 border border-rose-500/20">
          <Type className="w-3.5 h-3.5" />
          <span>Universal Typography & Code Casing</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          Case Converter & Code Casing Formatter
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl">
          Convert any text between Sentence case, UPPERCASE, lowercase, Title Case,
          programming styles like camelCase, snake_case, and kebab-case with 1-click clipboard actions.
        </p>
      </div>

      {/* Toast alert banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-zinc-900 border border-emerald-500/40 text-emerald-400 px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Converter Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
        {/* Main Text Input & Output Area */}
        <div className="lg:col-span-8 flex flex-col gap-3">
          <div className="bg-zinc-900/60 border border-white/10 rounded-xl overflow-hidden flex flex-col">
            {/* Top Toolbar */}
            <div className="bg-zinc-950/80 border-b border-white/10 px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-4 text-zinc-400">
                <span>
                  Words: <strong className="text-white font-mono">{stats.words}</strong>
                </span>
                <span>
                  Characters: <strong className="text-white font-mono">{stats.chars}</strong>
                </span>
                <span>
                  Lines: <strong className="text-white font-mono">{stats.lines}</strong>
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleDownload}
                  disabled={!text}
                  className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-zinc-300 disabled:opacity-30 flex items-center gap-1 transition"
                >
                  <Download className="w-3 h-3" />
                  <span>Download</span>
                </button>

                <button
                  onClick={copyToClipboard}
                  disabled={!text}
                  className="px-2.5 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 disabled:opacity-30 flex items-center gap-1 transition font-medium"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? "Copied" : "Copy Result"}</span>
                </button>

                <button
                  onClick={() => {
                    setText("");
                    showToast("Editor cleared");
                  }}
                  disabled={!text}
                  className="px-2 py-1 rounded bg-white/5 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 disabled:opacity-30 transition"
                  title="Clear text"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>

            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste or type text to convert case..."
              className="w-full h-80 p-4 bg-transparent text-zinc-100 placeholder-zinc-600 focus:outline-none resize-y font-mono text-sm leading-relaxed"
            />
          </div>
        </div>

        {/* Buttons Grid: Transform Actions */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-5 flex flex-col gap-4">
            <span className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">
              Standard Typography Cases
            </span>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={toSentenceCase}
                className="p-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-zinc-200 font-medium transition text-left"
              >
                Sentence case
                <span className="block text-[10px] text-zinc-500 mt-0.5">Capitalize first word</span>
              </button>

              <button
                onClick={toTitleCase}
                className="p-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-zinc-200 font-medium transition text-left"
              >
                Title Case
                <span className="block text-[10px] text-zinc-500 mt-0.5">Headline Style</span>
              </button>

              <button
                onClick={toUpperCase}
                className="p-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-zinc-200 font-medium transition text-left"
              >
                UPPERCASE
                <span className="block text-[10px] text-zinc-500 mt-0.5">ALL CAPITAL LETTERS</span>
              </button>

              <button
                onClick={toLowerCase}
                className="p-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-zinc-200 font-medium transition text-left"
              >
                lowercase
                <span className="block text-[10px] text-zinc-500 mt-0.5">all small letters</span>
              </button>
            </div>

            <span className="text-xs font-semibold text-zinc-300 uppercase tracking-wider pt-2 border-t border-white/5">
              Code & Engineering Styles
            </span>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <button
                onClick={toCamelCase}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-cyan-300 transition text-left"
              >
                camelCase
              </button>

              <button
                onClick={toPascalCase}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-indigo-300 transition text-left"
              >
                PascalCase
              </button>

              <button
                onClick={toKebabCase}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-emerald-300 transition text-left"
              >
                kebab-case
              </button>

              <button
                onClick={toSnakeCase}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-amber-300 transition text-left"
              >
                snake_case
              </button>

              <button
                onClick={toConstantCase}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-rose-300 transition text-left"
              >
                CONSTANT_CASE
              </button>

              <button
                onClick={toDotCase}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-purple-300 transition text-left"
              >
                dot.case
              </button>
            </div>

            <span className="text-xs font-semibold text-zinc-300 uppercase tracking-wider pt-2 border-t border-white/5">
              Utility & Formatting
            </span>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={toAlternatingCase}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-zinc-300 transition text-left font-mono"
              >
                aLtErNaTe
              </button>

              <button
                onClick={reverseText}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-zinc-300 transition text-left"
              >
                Reverse Text
              </button>

              <button
                onClick={stripExtraSpaces}
                className="col-span-2 p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-zinc-300 transition text-center"
              >
                Clean Extra Spaces & Blank Lines
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SEO FAQ Section */}
      <div className="border-t border-white/10 pt-10 mt-10">
        <h2 className="text-xl font-bold text-white mb-6">Frequently Asked Questions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div className="bg-zinc-900/40 border border-white/5 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-2">What is Title Case?</h3>
            <p className="text-zinc-400 leading-relaxed text-xs">
              Title Case capitalizes the first letter of major words while leaving short connecting words (prepositions and conjunctions like "and", "or", "in", "to") lowercase, matching standard editorial and book headline rules.
            </p>
          </div>
          <div className="bg-zinc-900/40 border border-white/5 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-2">How does camelCase vs PascalCase work?</h3>
            <p className="text-zinc-400 leading-relaxed text-xs">
              In camelCase, the initial word begins with a lowercase letter (e.g., <code className="text-cyan-400">userAccountProfile</code>). In PascalCase, every word including the first begins with an uppercase letter (e.g., <code className="text-indigo-400">UserAccountProfile</code>).
            </p>
          </div>
        </div>
      </div>

      <AdSlot id="toolout-case-bottom" format="horizontal" />
    </div>
  );
}
