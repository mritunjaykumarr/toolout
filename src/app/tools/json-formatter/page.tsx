"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Copy,
  Check,
  Trash2,
  Download,
  Upload,
  CheckCircle2,
  AlertTriangle,
  ArrowDownAZ,
  FileJson,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { ToolShell, Badge } from "@/components/tool-shell";

const SAMPLE_JSON = `{
  "example": true,
  "project": "Demo project",
  "tasks": ["format", "validate", "minify"],
  "settings": {"indent": 2}
}`;

export default function JsonFormatterPage() {
  const [inputJson, setInputJson] = useState(SAMPLE_JSON);
  const [indentation, setIndentation] = useState<number | "tab" | "minify">(2);
  const [sortKeys, setSortKeys] = useState(false);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<"code" | "tree">("code");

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
      let parsed: unknown = JSON.parse(inputJson);

      if (sortKeys && typeof parsed === "object" && parsed !== null) {
        const deepSort = (obj: unknown): unknown => {
          if (Array.isArray(obj)) {
            return obj.map(deepSort);
          }
          if (typeof obj === "object" && obj !== null) {
            const record = obj as Record<string, unknown>;
            const sorted: Record<string, unknown> = {};
            Object.keys(record)
              .sort()
              .forEach((k) => {
                sorted[k] = deepSort(record[k]);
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
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Invalid JSON syntax";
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

  const renderJsonTree = (obj: unknown, depth = 0): React.ReactNode => {
    if (obj === null) {
      return <span className="text-[var(--danger)] font-semibold">null</span>;
    }
    if (typeof obj === "boolean") {
      return <span className="text-[var(--warning)] font-semibold">{String(obj)}</span>;
    }
    if (typeof obj === "number") {
      return <span className="text-[var(--info)] font-semibold">{obj}</span>;
    }
    if (typeof obj === "string") {
      return <span className="text-[var(--success)]">&quot;{obj}&quot;</span>;
    }

    if (Array.isArray(obj)) {
      if (obj.length === 0) return <span className="text-[var(--text-3)]">[]</span>;
      return (
        <div className="pl-4 border-l border-[var(--border-soft)] space-y-1 min-w-0">
          <span className="text-[var(--text-3)]">[</span>
          {obj.map((item, idx) => (
            <div key={idx} className="flex items-start gap-1.5 min-w-0">
              <span className="text-[var(--text-3)] select-none text-xs shrink-0">{idx}:</span>
              <div className="min-w-0 break-words">{renderJsonTree(item, depth + 1)}</div>
            </div>
          ))}
          <span className="text-[var(--text-3)]">]</span>
        </div>
      );
    }

    if (typeof obj === "object") {
      const record = obj as Record<string, unknown>;
      const keys = Object.keys(record);
      if (keys.length === 0) return <span className="text-[var(--text-3)]">{"{}"}</span>;
      return (
        <div className="pl-4 border-l border-[var(--border-soft)] space-y-1 min-w-0">
          <span className="text-[var(--text-3)]">{"{"}</span>
          {keys.map((k) => (
            <div key={k} className="flex items-start gap-1.5 flex-wrap min-w-0">
              <span className="text-[var(--accent)] font-semibold select-all">&quot;{k}&quot;:</span>
              <div className="min-w-0 break-words">{renderJsonTree(record[k], depth + 1)}</div>
            </div>
          ))}
          <span className="text-[var(--text-3)]">{"}"}</span>
        </div>
      );
    }

    return String(obj);
  };

  return (
    <ToolShell
      breadcrumbs={[
        { label: "Developer", href: "/tools" },
        { label: "JSON Formatter" },
      ]}
      eyebrow="DEVELOPER TOOL · VALIDATOR & TREE VIEW"
      title="JSON Formatter, Validator & Beautifier."
      italicTitleWord="Beautifier."
      description="Validate JSON syntax in real time, pinpoint parse errors, format with custom indentation, minify payloads, or inspect a nested tree view."
      processingMode="client"
      workspace={
        <div className="space-y-4">
          <div className="editorial-framed-workspace">
            {/* Unified Top Controls Toolbar */}
            <div className="editorial-pane-toolbar">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2">
                  <label
                    htmlFor="json-indent-select"
                    className="text-xs font-semibold uppercase tracking-wider text-[var(--text-2)]"
                  >
                    Indent
                  </label>
                  <select
                    id="json-indent-select"
                    value={indentation}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "minify" || val === "tab") setIndentation(val);
                      else setIndentation(Number(val));
                    }}
                    className="h-9 px-3 rounded-xl bg-[var(--input)] border-[1.5px] border-[var(--border)] text-[13px] font-medium text-[var(--text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] cursor-pointer"
                  >
                    <option value="2">2 Spaces</option>
                    <option value="4">4 Spaces</option>
                    <option value="tab">Tab</option>
                    <option value="minify">Minify (Compact)</option>
                  </select>
                </div>

                <label className="inline-flex items-center gap-2 cursor-pointer text-[13px] font-medium text-[var(--text)]">
                  <input
                    type="checkbox"
                    checked={sortKeys}
                    onChange={(e) => setSortKeys(e.target.checked)}
                    className="w-4 h-4 rounded border-[var(--border)] accent-[var(--accent)] cursor-pointer"
                  />
                  <span className="inline-flex items-center gap-1">
                    <ArrowDownAZ className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>Sort Keys (A-Z)</span>
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() => setInputJson(SAMPLE_JSON)}
                  className="theme-link text-[13px] font-semibold bg-transparent border-0 p-0 cursor-pointer"
                >
                  Load Sample JSON
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 ml-auto">
                <label className="editorial-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[13px] font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={!isValid || !formattedJson}
                  className="editorial-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[13px] font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Download</span>
                </button>

                <button
                  type="button"
                  onClick={copyFormatted}
                  disabled={!isValid || !formattedJson}
                  className="editorial-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[13px] font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Formatted</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Dual-Pane Editor & Output */}
            <div className="grid grid-cols-1 lg:grid-cols-2 divide-y-[1.5px] lg:divide-y-0 lg:divide-x-[1.5px] divide-[var(--border)] min-w-0">
              {/* Left Pane: Input JSON */}
              <div className="flex flex-col min-w-0">
                <div className="px-4 py-2.5 bg-[var(--surface-2)] border-b border-[var(--border-soft)] flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--text)]">Input JSON</span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-[var(--text-3)]">
                      {inputJson.length} chars · {inputJson ? inputJson.split("\n").length : 0} lines
                    </span>
                    {inputJson && (
                      <button
                        type="button"
                        onClick={() => setInputJson("")}
                        aria-label="Clear JSON input"
                        className="theme-link inline-flex items-center gap-1 text-xs font-semibold bg-transparent border-0 p-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Clear</span>
                      </button>
                    )}
                  </div>
                </div>

                <label htmlFor="json-raw-input" className="sr-only">
                  Raw JSON Input
                </label>
                <textarea
                  id="json-raw-input"
                  value={inputJson}
                  onChange={(e) => setInputJson(e.target.value)}
                  placeholder="Paste your unformatted or minified JSON here..."
                  spellCheck={false}
                  className="w-full h-[340px] lg:h-[480px] p-4 bg-[var(--input)] text-[var(--text)] placeholder:text-[var(--text-3)] outline-none font-mono text-[13px] leading-relaxed resize-y border-0"
                />
              </div>

              {/* Right Pane: Formatted Output / Tree View */}
              <div className="flex flex-col min-w-0">
                <div className="px-4 py-2 bg-[var(--surface-2)] border-b border-[var(--border-soft)] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div
                    role="tablist"
                    aria-label="Output format view"
                    className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-[var(--surface)] border border-[var(--border-soft)]"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewMode === "code"}
                      onClick={() => setViewMode("code")}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        viewMode === "code"
                          ? "bg-[var(--accent)] text-[var(--accent-text-on)] border border-[var(--border)] shadow-[1px_1px_0_var(--shadow-hard)]"
                          : "text-[var(--text-2)] hover:text-[var(--text)]"
                      }`}
                    >
                      Raw Code
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewMode === "tree"}
                      onClick={() => setViewMode("tree")}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        viewMode === "tree"
                          ? "bg-[var(--accent)] text-[var(--accent-text-on)] border border-[var(--border)] shadow-[1px_1px_0_var(--shadow-hard)]"
                          : "text-[var(--text-2)] hover:text-[var(--text)]"
                      }`}
                    >
                      Tree View
                    </button>
                  </div>

                  {isValid ? (
                    <Badge
                      variant="success"
                      size="sm"
                      icon={<CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                    >
                      Valid JSON Syntax
                    </Badge>
                  ) : (
                    <Badge
                      variant="danger"
                      size="sm"
                      icon={<AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />}
                    >
                      Invalid JSON {errorLine ? `(Line ~${errorLine})` : ""}
                    </Badge>
                  )}
                </div>

                <div className="w-full h-[340px] lg:h-[480px] p-4 bg-[var(--input)] overflow-auto font-mono text-[13px] leading-relaxed min-w-0">
                  {!isValid ? (
                    <div
                      role="alert"
                      className="p-4 rounded-xl bg-[var(--danger-soft)] border-[1.5px] border-[var(--danger)] text-[var(--danger)] space-y-2"
                    >
                      <div className="flex items-center gap-2 font-semibold text-sm">
                        <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>JSON Parsing Error</span>
                      </div>
                      <p className="text-xs font-mono break-words">{errorMessage}</p>
                      {errorLine && (
                        <p className="text-xs">
                          Check around line {errorLine} for missing quotes, trailing commas, or unclosed brackets.
                        </p>
                      )}
                    </div>
                  ) : viewMode === "code" ? (
                    formattedJson ? (
                      <pre className="m-0 text-[var(--text)] whitespace-pre select-all">
                        <code>{formattedJson}</code>
                      </pre>
                    ) : (
                      <div className="h-full flex items-center justify-center">
                        <EmptyState
                          icon={FileJson}
                          badge="JSON Validator & Formatter"
                          title="Formatted JSON will appear here"
                          description="Paste or upload unformatted, compressed, or raw JSON on the left to validate and format."
                        />
                      </div>
                    )
                  ) : parsedObject !== null && parsedObject !== undefined ? (
                    <div className="space-y-1 text-[13px] min-w-0">
                      {renderJsonTree(parsedObject)}
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center">
                      <EmptyState
                        icon={FileJson}
                        badge="Tree View"
                        title="Tree structure will appear here"
                        description="Enter valid JSON on the left to explore properties and arrays interactively."
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 44px Status Strip */}
            <div className="editorial-pane-status">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text)]">
                <ShieldCheck className="w-4 h-4 text-[var(--success)] shrink-0" aria-hidden="true" />
                <span>
                  Local JSON.parse / JSON.stringify ·{" "}
                  {isValid ? `${formattedJson.length} chars formatted` : "Syntax error"}
                </span>
              </span>

              <div className="flex flex-wrap items-center gap-4 text-xs">
                <Link
                  href="/tools/json-to-ts"
                  className="theme-link inline-flex items-center gap-1 font-semibold"
                >
                  <span>Generate TypeScript types from a JSON example</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/tools/diff-checker"
                  className="theme-link inline-flex items-center gap-1 font-semibold"
                >
                  <span>Compare two formatted JSON documents</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      }
      whyUseTitle="Fix JSON syntax before formatting or exporting"
      whyUseIntro='Try this example — Invalid: {"name":"Asha",}. Valid: {"name":"Asha"}. Removing the trailing comma fixes this example. Minification removes whitespace outside strings; it does not compress a file into ZIP or gzip.'
      whyUseFeatures={[
        {
          title: "1. Paste JSON or Choose a File",
          description:
            "Paste JSON or choose a JSON file. The initial example is demonstration data, not ToolOut usage statistics.",
        },
        {
          title: "2. Inspect Reported Parse Errors",
          description:
            "If validation fails, inspect the reported parse error. Use double quotes around keys and strings, remove trailing commas, and close each bracket.",
        },
        {
          title: "3. Format, Sort, Minify & Inspect Tree",
          description:
            "Choose indentation, key sorting or minification. Copy or download only a valid result. Switch to tree view to inspect nested objects and arrays.",
        },
      ]}
      idealWorkflowsTitle="Privacy and Limitations"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: "Local Browser Processing",
          description:
            "Formatting runs locally using JavaScript JSON.parse and JSON.stringify. Prefer sanitized samples over credentials or personal data.",
        },
        {
          title: "Integer Precision & Key Handling",
          description:
            "Numbers beyond JavaScript's safe integer range can lose precision: keep identifiers as quoted strings. Duplicate object keys are not retained.",
        },
        {
          title: "Syntax Check vs. JSON Schema",
          description:
            "This checks JSON syntax, not compliance with a JSON Schema. Use JSON to TypeScript or Diff Checker to continue your workflow.",
        },
      ]}
      faqs={[
        {
          question: "Why did my JSON fail validation?",
          answer:
            "Common JSON errors include using single quotes instead of double quotes around keys and strings, trailing commas after the last element of an array or object, or unquoted keys. Valid JSON strictly requires double quotes.",
        },
        {
          question: "Is it safe to format sensitive JSON data with ToolOut?",
          answer:
            "JSON formatting runs locally in your browser using JSON.parse and JSON.stringify. Prefer sanitized samples over credentials or personal data.",
        },
        {
          question: "Does minifying JSON compress the file like ZIP or gzip?",
          answer:
            "No. Minification removes whitespace outside strings to produce compact JSON text; it does not compress a file into ZIP or gzip.",
        },
        {
          question: "Why can very large integer IDs change when formatted?",
          answer:
            "Numbers beyond JavaScript's safe integer range (Number.MAX_SAFE_INTEGER) can lose precision during JSON.parse. Keep large numeric identifiers as quoted strings.",
        },
      ]}
      relatedToolIds={["json-to-ts", "diff-checker", "dev-utils"]}
    />
  );
}
