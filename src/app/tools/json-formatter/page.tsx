"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft, Copy, Check, Trash2, Download, Upload,
  Sparkles, CheckCircle2, AlertTriangle, Minimize2,
  Maximize2, ArrowDownAZ, RefreshCw, Code2, FileJson
} from "lucide-react";
import AdSlot from "@/components/AdSlot";
import EmptyState from "@/components/EmptyState";

const SAMPLE_JSON = `{
  "api": "ToolOut Suite",
  "version": "2.4.0",
  "status": 200,
  "data": {
    "organization": "ToolOut Labs",
    "verified": true,
    "metrics": {
      "activeUsers": 482910,
      "uptime": 99.98,
      "responseTimeMs": 18
    },
    "features": [
      "Client-side processing",
      "Zero server uploads",
      "Vector PDF generators",
      "TypeScript type engines"
    ],
    "contact": {
      "support": "support@toolout.online",
      "location": "Global / Browser-Native"
    }
  }
}`;

export default function JsonFormatterPage() {
  const [inputJson, setInputJson] = useState(SAMPLE_JSON);
  const [indentation, setIndentation] = useState<number | "tab" | "minify">(2);
  const [sortKeys, setSortKeys] = useState(false);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<"code" | "tree">("code");

  // Syntax and formatted result
  const { formattedJson, parsedObject, isValid, errorMessage, errorLine } = useMemo(() => {
    if (!inputJson.trim()) {
      return {
        formattedJson: "",
        parsedObject: null,
        isValid: true,
        errorMessage: null,
        errorLine: null,
      };
    }

    try {
      let parsed = JSON.parse(inputJson);

      // Sort keys alphabetically if enabled
      if (sortKeys && typeof parsed === "object" && parsed !== null) {
        const deepSort = (obj: any): any => {
          if (Array.isArray(obj)) {
            return obj.map(deepSort);
          }
          if (typeof obj === "object" && obj !== null) {
            const sorted: Record<string, any> = {};
            Object.keys(obj)
              .sort()
              .forEach((k) => {
                sorted[k] = deepSort(obj[k]);
              });
            return sorted;
          }
          return obj;
        };
        parsed = deepSort(parsed);
      }

      let formatted = "";
      if (indentation === "minify") {
        formatted = JSON.stringify(parsed);
      } else if (indentation === "tab") {
        formatted = JSON.stringify(parsed, null, "\t");
      } else {
        formatted = JSON.stringify(parsed, null, indentation);
      }

      return {
        formattedJson: formatted,
        parsedObject: parsed,
        isValid: true,
        errorMessage: null,
        errorLine: null,
      };
    } catch (err: any) {
      // Extract line & column if present in error message
      const msg = err?.message || "Invalid JSON syntax";
      const lineMatch = msg.match(/position\s+(\d+)/i);
      let errorLineNum: number | null = null;
      if (lineMatch) {
        const pos = parseInt(lineMatch[1], 10);
        errorLineNum = inputJson.slice(0, pos).split("\n").length;
      }

      return {
        formattedJson: "",
        parsedObject: null,
        isValid: false,
        errorMessage: msg,
        errorLine: errorLineNum,
      };
    }
  }, [inputJson, indentation, sortKeys]);

  const copyFormatted = () => {
    if (!formattedJson) return;
    navigator.clipboard.writeText(formattedJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!formattedJson) return;
    const blob = new Blob([formattedJson], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `formatted-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setInputJson(String(event.target?.result || ""));
    };
    reader.readAsText(file);
  };

  // Helper function to render collapsible JSON tree
  const renderJsonTree = (obj: any, depth = 0): React.ReactNode => {
    if (obj === null) return <span className="text-rose-400">null</span>;
    if (typeof obj === "boolean") return <span className="text-amber-400">{String(obj)}</span>;
    if (typeof obj === "number") return <span className="text-emerald-400">{obj}</span>;
    if (typeof obj === "string") return <span className="text-cyan-300">&quot;{obj}&quot;</span>;

    if (Array.isArray(obj)) {
      if (obj.length === 0) return <span className="text-zinc-500">[]</span>;
      return (
        <div className="pl-4 border-l border-white/10 space-y-1">
          <span className="text-zinc-500">[</span>
          {obj.map((item, idx) => (
            <div key={idx} className="flex items-start gap-1">
              <span className="text-zinc-600 select-none text-[10px]">{idx}:</span>
              {renderJsonTree(item, depth + 1)}
            </div>
          ))}
          <span className="text-zinc-500">]</span>
        </div>
      );
    }

    if (typeof obj === "object") {
      const keys = Object.keys(obj);
      if (keys.length === 0) return <span className="text-zinc-500">{"{}"}</span>;
      return (
        <div className="pl-4 border-l border-white/10 space-y-1">
          <span className="text-zinc-500">{"{"}</span>
          {keys.map((k) => (
            <div key={k} className="flex items-start gap-1.5 flex-wrap">
              <span className="text-indigo-300 font-semibold select-all">&quot;{k}&quot;:</span>
              {renderJsonTree(obj[k], depth + 1)}
            </div>
          ))}
          <span className="text-zinc-500">{"}"}</span>
        </div>
      );
    }

    return String(obj);
  };

  return (
    <div className="tool-screen">
      <AdSlot id="toolout-json-top" format="horizontal" />

      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">JSON Formatter & Validator</span>
      </div>

      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-indigo-500/10 text-indigo-400 text-xs font-medium mb-3 border border-indigo-500/20">
          <FileJson className="w-3.5 h-3.5" />
          <span>Real-Time Syntax Validator</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          JSON Formatter, Validator & Beautifier
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl">
          Validate JSON syntax in real-time, pinpoint parse errors, format with custom indentation,
          minify payloads, or explore with a collapsible interactive tree view.
        </p>
      </div>

      {/* Formatting Controls Toolbar */}
      <div className="bg-zinc-900/80 border border-white/10 rounded-xl p-3.5 mb-6 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Left: Indentation options & Sorting */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 text-zinc-400">
            <span>Indent:</span>
            <select
              value={indentation}
              onChange={(e) => {
                const val = e.target.value;
                if (val === "minify" || val === "tab") setIndentation(val);
                else setIndentation(Number(val));
              }}
              className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-white/10 text-zinc-200 text-xs focus:outline-none"
            >
              <option value="2">2 Spaces</option>
              <option value="4">4 Spaces</option>
              <option value="tab">Tab</option>
              <option value="minify">Minify (Compact)</option>
            </select>
          </div>

          <label className="flex items-center gap-2 cursor-pointer text-zinc-300">
            <input
              type="checkbox"
              checked={sortKeys}
              onChange={(e) => setSortKeys(e.target.checked)}
              className="rounded border-white/20 bg-zinc-950 text-indigo-500 focus:ring-0"
            />
            <span className="flex items-center gap-1">
              <ArrowDownAZ className="w-3.5 h-3.5 text-indigo-400" />
              <span>Sort Keys (A-Z)</span>
            </span>
          </label>

          <button
            onClick={() => setInputJson(SAMPLE_JSON)}
            className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 transition"
          >
            Load Sample JSON
          </button>
        </div>

        {/* Center: Validation Status Chip */}
        <div>
          {isValid ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/30 text-xs">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Valid JSON Syntax</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 text-rose-400 font-semibold border border-rose-500/30 text-xs">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Invalid JSON {errorLine ? `(Line ~${errorLine})` : ""}</span>
            </span>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex rounded-lg bg-zinc-950 p-1 border border-white/10">
            <button
              onClick={() => setViewMode("code")}
              className={`px-2.5 py-1 rounded text-xs font-medium transition ${
                viewMode === "code"
                  ? "bg-indigo-500 text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Raw Code
            </button>
            <button
              onClick={() => setViewMode("tree")}
              className={`px-2.5 py-1 rounded text-xs font-medium transition ${
                viewMode === "tree"
                  ? "bg-indigo-500 text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Tree View
            </button>
          </div>

          <label className="cursor-pointer px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 flex items-center gap-1 border border-white/10 transition">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload</span>
            <input type="file" accept=".json,application/json" onChange={handleFileUpload} className="hidden" />
          </label>

          <button
            onClick={handleDownload}
            disabled={!isValid || !formattedJson}
            className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 disabled:opacity-30 flex items-center gap-1 border border-white/10 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>

          <button
            onClick={copyFormatted}
            disabled={!isValid || !formattedJson}
            className="px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 disabled:opacity-30 flex items-center gap-1.5 transition font-medium"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "Copied" : "Copy Formatted"}</span>
          </button>

          <button
            onClick={() => setInputJson("")}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 transition"
            title="Clear all"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Editor & Output Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
        {/* Left: Input Editor */}
        <div className="bg-zinc-900/60 border border-white/10 rounded-xl overflow-hidden flex flex-col">
          <div className="bg-zinc-950/80 border-b border-white/10 px-4 py-2 flex items-center justify-between text-xs text-zinc-400">
            <span className="font-semibold text-white">Input JSON</span>
            <span className="font-mono text-[11px] text-zinc-500">
              {inputJson.length} bytes • {inputJson.split("\n").length} lines
            </span>
          </div>
          <textarea
            value={inputJson}
            onChange={(e) => setInputJson(e.target.value)}
            placeholder="Paste your unformatted or minified JSON here..."
            className="w-full h-[520px] p-4 bg-transparent text-zinc-100 placeholder-zinc-600 focus:outline-none font-mono text-xs leading-relaxed resize-y"
          />
        </div>

        {/* Right: Formatted Output / Tree */}
        <div className="bg-zinc-900/60 border border-white/10 rounded-xl overflow-hidden flex flex-col">
          <div className="bg-zinc-950/80 border-b border-white/10 px-4 py-2 flex items-center justify-between text-xs text-zinc-400">
            <span className="font-semibold text-indigo-400">
              {viewMode === "code" ? "Formatted JSON Output" : "Interactive Tree View"}
            </span>
            <span className="font-mono text-[11px] text-zinc-500">
              {isValid ? `${formattedJson.length} bytes` : "Syntax error"}
            </span>
          </div>

          <div className="w-full h-[520px] p-4 bg-zinc-950/40 overflow-auto font-mono text-xs leading-relaxed">
            {!isValid ? (
              <div className="p-4 rounded-lg bg-rose-950/30 border border-rose-500/30 text-rose-300 space-y-2">
                <div className="flex items-center gap-2 font-semibold">
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                  <span>JSON Parsing Error</span>
                </div>
                <p className="text-xs text-rose-200 font-mono">{errorMessage}</p>
                {errorLine && (
                  <p className="text-[11px] text-rose-400">
                    Check around line {errorLine} for missing quotes, trailing commas, or brackets.
                  </p>
                )}
              </div>
            ) : viewMode === "code" ? (
              formattedJson ? (
                <pre className="text-emerald-300/90 whitespace-pre-wrap select-all">
                  {formattedJson}
                </pre>
              ) : (
                <div className="h-full flex items-center justify-center py-12">
                  <EmptyState
                    icon={FileJson}
                    badge="JSON Validator & Formatter"
                    title="Formatted JSON will appear here"
                    description="Paste or upload unformatted, compressed, or raw JSON on the left to validate and format."
                  />
                </div>
              )
            ) : (
              parsedObject ? (
                <div className="space-y-1 text-xs">
                  {renderJsonTree(parsedObject)}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center py-12">
                  <EmptyState
                    icon={FileJson}
                    badge="Tree View"
                    title="Tree structure will appear here"
                    description="Enter valid JSON on the left to explore properties and arrays interactively."
                  />
                </div>
              )
            )}
          </div>
        </div>
      </div>

      {/* SEO FAQ Section */}
      <div className="border-t border-white/10 pt-10 mt-10">
        <h2 className="text-xl font-bold text-white mb-6">Frequently Asked Questions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div className="bg-zinc-900/40 border border-white/5 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-2">Why did my JSON fail validation?</h3>
            <p className="text-zinc-400 leading-relaxed text-xs">
              Common JSON errors include using single quotes instead of double quotes around keys and strings, trailing commas after the last element of an array or object, or unquoted keys. Valid JSON strictly requires double quotes.
            </p>
          </div>
          <div className="bg-zinc-900/40 border border-white/5 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-2">Is it safe to format sensitive JSON data with ToolOut?</h3>
            <p className="text-zinc-400 leading-relaxed text-xs">
              Yes, 100%. ToolOut executes the parser inside your client's web browser JavaScript engine. Your API keys, auth payloads, and database records are never transmitted across the internet.
            </p>
          </div>
        </div>
      </div>

      <AdSlot id="toolout-json-bottom" format="horizontal" />
    </div>
  );
}
