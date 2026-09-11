"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Copy, Check, Terminal, RefreshCw, Sparkles } from "lucide-react";
import AdSlot from "@/components/AdSlot";

export default function DevUtilsPage() {
  const [activeTab, setActiveTab] = useState<"uuid" | "base64" | "hash">("uuid");

  // UUID State
  const [uuidCount, setUuidCount] = useState(5);
  const [uuids, setUuids] = useState<string[]>([]);
  const [copiedUuid, setCopiedUuid] = useState(false);

  // Base64 State
  const [b64Input, setB64Input] = useState("Hello from ToolOut Suite!");
  const [b64Mode, setB64Mode] = useState<"encode" | "decode">("encode");
  const [b64Output, setB64Output] = useState("");
  const [copiedB64, setCopiedB64] = useState(false);

  // Hash State
  const [hashInput, setHashInput] = useState("ToolOut Security Hash");
  const [sha256Hash, setSha256Hash] = useState("");
  const [copiedHash, setCopiedHash] = useState(false);

  // Generate UUIDs
  const generateUuids = (count: number) => {
    const list: string[] = [];
    for (let i = 0; i < count; i++) {
      list.push(crypto.randomUUID());
    }
    setUuids(list);
  };

  // Convert Base64
  const processBase64 = (text: string, mode: "encode" | "decode") => {
    try {
      if (mode === "encode") {
        setB64Output(btoa(unescape(encodeURIComponent(text))));
      } else {
        setB64Output(decodeURIComponent(escape(atob(text))));
      }
    } catch {
      setB64Output("❌ Invalid input for Base64 " + mode);
    }
  };

  // Generate Hash
  const calculateSha256 = async (str: string) => {
    try {
      const buffer = new TextEncoder().encode(str);
      const digest = await crypto.subtle.digest("SHA-256", buffer);
      const hashArray = Array.from(new Uint8Array(digest));
      const hex = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
      setSha256Hash(hex);
    } catch {
      setSha256Hash("");
    }
  };

  // Initial generation on mount
  useEffect(() => {
    generateUuids(5);
    processBase64("Hello from ToolOut Suite!", "encode");
    calculateSha256("ToolOut Security Hash");
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      
      {/* Breadcrumb Navigation */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">Dev Utilities</span>
      </div>

      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-500/10 text-emerald-400 text-xs font-medium mb-3 border border-emerald-500/20">
          <Terminal className="w-3.5 h-3.5" />
          <span>Core Engineering Micro-Tools</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2">
          Developer Micro-Utilities Suite
        </h1>
        <p className="text-zinc-400 text-xs md:text-sm max-w-2xl">
          High-performance batch UUID v4 generation, Base64 encoding/decoding, and cryptographic SHA-256 hash calculations.
        </p>
      </div>

      {/* Tabs Row */}
      <div className="flex gap-2 border-b border-white/10 pb-3 mb-8 overflow-x-auto no-scrollbar touch-pan-x">
        {[
          { id: "uuid", label: "UUID v4 Generator" },
          { id: "base64", label: "Base64 Encoder / Decoder" },
          { id: "hash", label: "SHA-256 Hash Tool" }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? "bg-white text-black font-semibold shadow-sm"
                : "bg-white/[0.03] text-zinc-400 hover:text-white hover:bg-white/5"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: UUID */}
      {activeTab === "uuid" && (
        <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6 max-w-2xl">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">Batch UUID v4 Identifiers</h3>
            <div className="flex items-center gap-2">
              <select
                value={uuidCount}
                onChange={e => {
                  const val = Number(e.target.value);
                  setUuidCount(val);
                  generateUuids(val);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
              >
                <option value={1}>1 UUID</option>
                <option value={5}>5 UUIDs</option>
                <option value={10}>10 UUIDs</option>
                <option value={25}>25 UUIDs</option>
              </select>
              <button
                onClick={() => generateUuids(uuidCount)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10 text-xs font-medium transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Regenerate</span>
              </button>
            </div>
          </div>

          <div className="space-y-2 mb-4">
            {uuids.map((id, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-[#111111] border border-white/10 text-xs font-mono text-zinc-200">
                <span>{id}</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(id);
                    setCopiedUuid(true);
                    setTimeout(() => setCopiedUuid(false), 1500);
                  }}
                  className="p-1.5 rounded hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
                  title="Copy single UUID"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={() => {
              navigator.clipboard.writeText(uuids.join("\n"));
              setCopiedUuid(true);
              setTimeout(() => setCopiedUuid(false), 2000);
            }}
            className="w-full py-2.5 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
          >
            {copiedUuid ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedUuid ? "All UUIDs Copied!" : "Copy All UUIDs to Clipboard"}</span>
          </button>
        </div>
      )}

      {/* Tab 2: Base64 */}
      {activeTab === "base64" && (
        <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6 max-w-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">Base64 Converter</h3>
            <div className="flex gap-1 bg-white/[0.04] p-1 rounded-lg border border-white/10 text-xs">
              <button
                onClick={() => {
                  setB64Mode("encode");
                  processBase64(b64Input, "encode");
                }}
                className={`px-3 py-1 rounded-md transition-colors ${b64Mode === "encode" ? "bg-white text-black font-semibold" : "text-zinc-400 hover:text-white"}`}
              >
                Encode
              </button>
              <button
                onClick={() => {
                  setB64Mode("decode");
                  processBase64(b64Input, "decode");
                }}
                className={`px-3 py-1 rounded-md transition-colors ${b64Mode === "decode" ? "bg-white text-black font-semibold" : "text-zinc-400 hover:text-white"}`}
              >
                Decode
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Input String ({b64Mode === "encode" ? "Plain text" : "Base64 string"})
            </label>
            <textarea
              rows={4}
              value={b64Input}
              onChange={e => {
                setB64Input(e.target.value);
                processBase64(e.target.value, b64Mode);
              }}
              className="w-full p-3 rounded-lg bg-[#111111] border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-white/30"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-zinc-400">Result Output</label>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(b64Output);
                  setCopiedB64(true);
                  setTimeout(() => setCopiedB64(false), 2000);
                }}
                className="text-xs text-zinc-300 hover:text-white flex items-center gap-1 transition-colors"
              >
                {copiedB64 ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedB64 ? "Copied!" : "Copy Result"}</span>
              </button>
            </div>
            <pre className="p-3 rounded-lg bg-[#0e0e0e] border border-white/10 text-xs font-mono text-zinc-200 break-all max-h-40 overflow-y-auto">
              <code>{b64Output}</code>
            </pre>
          </div>
        </div>
      )}

      {/* Tab 3: SHA-256 */}
      {activeTab === "hash" && (
        <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6 max-w-2xl space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">Cryptographic SHA-256 Hash</h3>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Input Text or Payload</label>
            <textarea
              rows={4}
              value={hashInput}
              onChange={e => {
                setHashInput(e.target.value);
                calculateSha256(e.target.value);
              }}
              className="w-full p-3 rounded-lg bg-[#111111] border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-white/30"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-zinc-400">Calculated SHA-256 Digest (Hex)</label>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(sha256Hash);
                  setCopiedHash(true);
                  setTimeout(() => setCopiedHash(false), 2000);
                }}
                className="text-xs text-zinc-300 hover:text-white flex items-center gap-1 transition-colors"
              >
                {copiedHash ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedHash ? "Copied!" : "Copy Hash"}</span>
              </button>
            </div>
            <pre className="p-3 rounded-lg bg-[#0e0e0e] border border-white/10 text-xs font-mono text-zinc-200 break-all">
              <code>{sha256Hash}</code>
            </pre>
          </div>
        </div>
      )}

      {/* AdSense Placement */}
      <AdSlot format="horizontal" />

    </div>
  );
}
