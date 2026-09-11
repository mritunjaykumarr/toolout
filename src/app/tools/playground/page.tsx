"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Play, Cpu, Code2, Copy, Check, Sparkles, RefreshCw } from "lucide-react";
import AdSlot from "@/components/AdSlot";

const PRESETS = [
  {
    name: "Minimal Card",
    code: `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #000000;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #ffffff;
    }
    .card {
      padding: 2.5rem;
      border-radius: 16px;
      background: #0a0a0a;
      border: 1px solid rgba(255, 255, 255, 0.12);
      text-align: center;
      max-width: 360px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.8);
    }
    .badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 500;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: #a1a1aa;
      margin-bottom: 1rem;
    }
    h1 {
      margin: 0 0 0.5rem;
      font-size: 1.5rem;
      font-weight: 700;
      color: #ffffff;
      letter-spacing: -0.02em;
    }
    p {
      color: #a1a1aa;
      font-size: 0.9rem;
      line-height: 1.5;
      margin: 0 0 1.5rem;
    }
    button {
      padding: 0.65rem 1.4rem;
      border-radius: 8px;
      border: none;
      background: #ffffff;
      color: #000000;
      font-weight: 600;
      font-size: 0.85rem;
      cursor: pointer;
      transition: opacity 0.2s;
    }
    button:hover {
      opacity: 0.9;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">ToolOut Sandbox</div>
    <h1>Minimalist UI Component</h1>
    <p>Live frontend sandbox runner with instant rendering and zero latency.</p>
    <button onclick="alert('Component rendered successfully in ToolOut Sandbox!')">Run Interactive Action</button>
  </div>
</body>
</html>`
  },
  {
    name: "Glassmorphism",
    code: `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: radial-gradient(circle at top left, #3b82f6 0%, #09090b 60%);
      font-family: system-ui, sans-serif;
      color: white;
    }
    .glass {
      background: rgba(255, 255, 255, 0.07);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 20px;
      padding: 30px;
      box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
      max-width: 320px;
      text-align: center;
    }
    .tag {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #93c5fd;
      font-weight: bold;
    }
    h2 { margin: 12px 0 8px; font-size: 20px; }
    p { font-size: 13px; color: #d1d5db; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="glass">
    <div class="tag">Next-Gen CSS</div>
    <h2>Glassmorphism UI</h2>
    <p>Frosted glass effect with high-performance CSS backdrop-filters.</p>
  </div>
</body>
</html>`
  },
  {
    name: "Neon Glow",
    code: `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #050505;
      font-family: monospace;
    }
    .neon-box {
      border: 2px solid #10b981;
      padding: 24px 36px;
      border-radius: 12px;
      color: #10b981;
      text-align: center;
      box-shadow: 0 0 15px rgba(16, 185, 129, 0.4), inset 0 0 15px rgba(16, 185, 129, 0.2);
      animation: pulse 2s infinite ease-in-out;
    }
    @keyframes pulse {
      0%, 100% { box-shadow: 0 0 15px rgba(16, 185, 129, 0.4); }
      50% { box-shadow: 0 0 25px rgba(16, 185, 129, 0.8), inset 0 0 10px rgba(16, 185, 129, 0.3); }
    }
    h3 { margin: 0; font-size: 18px; letter-spacing: 2px; }
  </style>
</head>
<body>
  <div class="neon-box">
    <h3>CYBERPUNK ENGINE</h3>
    <p style="margin: 8px 0 0; font-size: 12px; color: #6ee7b7;">ACTIVE & SECURE</p>
  </div>
</body>
</html>`
  }
];

export default function PlaygroundPage() {
  const [htmlCode, setHtmlCode] = useState(PRESETS[0].code);
  const [copied, setCopied] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      
      {/* Breadcrumb Navigation */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">Code Playground</span>
      </div>

      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-blue-500/10 text-blue-400 text-xs font-medium mb-3 border border-blue-500/20">
            <Cpu className="w-3.5 h-3.5" />
            <span>Frontend Sandbox Runner</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2">
            Interactive Code Playground &amp; Sandbox
          </h1>
          <p className="text-zinc-400 text-xs md:text-sm max-w-2xl">
            Prototype UI components, test modern CSS styles, and test frontend interactions in real-time with zero latency.
          </p>
        </div>

        {/* Preset Selector */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-zinc-500 mr-1 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Presets:
          </span>
          {PRESETS.map((p) => (
            <button
              key={p.name}
              onClick={() => setHtmlCode(p.code)}
              className="px-2.5 py-1 text-xs rounded-md bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 transition-colors"
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Editor Pane */}
        <div className="lg:col-span-6 space-y-3">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-4 md:p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-emerald-400" />
                <span>Source Code (HTML/CSS/JS)</span>
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(htmlCode);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied!" : "Copy Code"}</span>
              </button>
            </div>

            <textarea
              rows={22}
              value={htmlCode}
              onChange={e => setHtmlCode(e.target.value)}
              className="w-full p-4 rounded-xl bg-[#111111] border border-white/10 font-mono text-xs text-zinc-200 focus:outline-none focus:border-blue-500/40 leading-relaxed min-h-[300px] md:min-h-[440px]"
              spellCheck={false}
            />
          </div>
        </div>

        {/* Live Preview Canvas */}
        <div className="lg:col-span-6 space-y-3">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-4 md:p-5 h-full flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                <Play className="w-3.5 h-3.5 text-blue-400" />
                <span>Live Rendering Sandbox</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Auto-Refreshed
              </span>
            </div>

            <div className="flex-1 min-h-[320px] md:min-h-[440px] rounded-xl overflow-hidden border border-white/10 bg-black">
              <iframe
                title="Live Sandbox"
                srcDoc={htmlCode}
                sandbox="allow-scripts"
                className="w-full h-full min-h-[320px] md:min-h-[440px] border-none"
              />
            </div>
          </div>
        </div>

      </div>

      {/* AdSense Placement */}
      <AdSlot format="horizontal" />

    </div>
  );
}
