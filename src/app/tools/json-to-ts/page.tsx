"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Copy, Check, Code2, FileCode2 } from "lucide-react";
import AdSlot from "@/components/AdSlot";

export default function JsonToTsPage() {
  const [rootName, setRootName] = useState("UserResponse");
  const [jsonInput, setJsonInput] = useState(`{
  "status": "success",
  "data": {
    "id": "usr_78942",
    "name": "Mritunjay Kumar",
    "email": "me@mritify.online",
    "role": "Lead Architect",
    "isVerified": true,
    "skills": ["React 19", "Next.js", "TypeScript", "Node.js"],
    "stats": {
      "projectsCompleted": 24,
      "uptimeRate": 99.99
    }
  }
}`);
  const [tsOutput, setTsOutput] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Conversion logic
  const convertJson = () => {
    try {
      setError(null);
      const parsed = JSON.parse(jsonInput);
      const interfaces: string[] = [];

      function parseType(val: unknown, name: string): string {
        if (val === null) return "null";
        if (Array.isArray(val)) {
          if (val.length === 0) return "any[]";
          const itemType = parseType(val[0], `${name}Item`);
          return `${itemType}[]`;
        }
        if (typeof val === "object") {
          const subName = name.charAt(0).toUpperCase() + name.slice(1);
          const fields: string[] = [];
          for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
            const fieldType = parseType(v, `${subName}_${k}`);
            fields.push(`  ${k}: ${fieldType};`);
          }
          interfaces.push(`export interface ${subName} {\n${fields.join("\n")}\n}`);
          return subName;
        }
        return typeof val;
      }

      const mainType = parseType(parsed, rootName);
      if (typeof parsed !== "object" || Array.isArray(parsed)) {
        setTsOutput(`export type ${rootName} = ${mainType};`);
      } else {
        setTsOutput(interfaces.reverse().join("\n\n"));
      }
    } catch (err: any) {
      setError(err.message || "Invalid JSON syntax");
      setTsOutput("// ❌ Error parsing JSON. Please ensure valid JSON syntax.");
    }
  };

  // Convert on mount
  useEffect(() => {
    convertJson();
  }, []);

  const copyOutput = () => {
    navigator.clipboard.writeText(tsOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      
      {/* Breadcrumb Navigation */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">JSON to TypeScript</span>
      </div>

      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.04] text-zinc-300 text-xs font-medium mb-3 border border-white/10">
          <Code2 className="w-3.5 h-3.5 text-zinc-400" />
          <span>Type System Protocol</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          JSON to TypeScript Interface Generator
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl">
          Instantly convert raw API payloads and JSON responses into strictly typed TypeScript interfaces and models.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Input Pane */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <FileCode2 className="w-4 h-4 text-zinc-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">JSON Input Payload</span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="text"
                  value={rootName}
                  onChange={e => setRootName(e.target.value)}
                  placeholder="RootInterface"
                  className="px-2.5 py-1 rounded-lg bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30 flex-1 sm:w-36"
                  title="Root Interface Name"
                />
                <button
                  onClick={convertJson}
                  className="px-3 py-1 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-semibold transition-colors shrink-0"
                >
                  Generate
                </button>
              </div>
            </div>

            <textarea
              rows={14}
              value={jsonInput}
              onChange={e => {
                setJsonInput(e.target.value);
              }}
              className="w-full max-w-full p-4 rounded-xl bg-[#111111] border border-white/10 font-mono text-xs text-zinc-200 focus:outline-none focus:border-white/30 leading-relaxed"
              placeholder="Paste raw JSON here..."
            />

            {error && (
              <p className="text-xs text-rose-400 mt-2 font-mono">
                ⚠ Syntax Error: {error}
              </p>
            )}
          </div>
        </div>

        {/* Right Output Pane */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">TypeScript Model Output</span>
              <button
                onClick={copyOutput}
                disabled={!tsOutput || !!error}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-zinc-200 disabled:opacity-50 text-black text-xs font-medium transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied!" : "Copy Interface"}</span>
              </button>
            </div>

            <pre className="p-4 rounded-xl bg-[#0e0e0e] border border-white/10 text-xs font-mono text-zinc-200 overflow-x-auto max-w-full min-h-[340px] leading-relaxed">
              <code>{tsOutput}</code>
            </pre>
          </div>
        </div>

      </div>

      {/* AdSense Placement */}
      <AdSlot format="horizontal" />

    </div>
  );
}
