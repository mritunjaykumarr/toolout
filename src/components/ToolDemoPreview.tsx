"use client";

import {
  FileText, PenTool, Minimize2, Sliders, Mail, Briefcase,
  Globe, Code2, Play, Terminal, Train, ArrowRight, ShieldCheck,
  Check, Lock, CheckCircle2, Zap, Sparkles, Hash, Layers,
  QrCode, Receipt, Type, SplitSquareVertical, KeyRound, FileJson, Clock, BarChart2,
  Video, Download
} from "lucide-react";

interface ToolDemoPreviewProps {
  toolId: string;
  category: string;
}

export default function ToolDemoPreview({ toolId }: ToolDemoPreviewProps) {
  switch (toolId) {
    /* ------------------------------------------------------------- */
    /* 1. PDF DOCUMENT EDITOR                                        */
    /* ------------------------------------------------------------- */
    case "pdf-editor":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          {/* Mini Editor Toolbar */}
          <div className="flex items-center justify-between pb-2 border-b border-white/[0.08] text-[10px] text-zinc-400 font-mono">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span className="text-zinc-300 font-semibold">PDF Studio</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 font-semibold text-[9px]">Text Tool</span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-semibold text-[9px]">Sign Active</span>
            </div>
          </div>

          {/* Mini Document Canvas */}
          <div className="bg-white/95 rounded-lg p-2.5 shadow-md text-[10px] text-zinc-800 space-y-1.5 relative my-auto">
            {/* Headline */}
            <div className="flex items-center justify-between">
              <div className="h-2 w-28 bg-zinc-700 rounded-sm" />
              <span className="text-[9px] font-mono text-zinc-500">Page 1/3</span>
            </div>
            
            {/* Highlighted text line */}
            <div className="flex items-center gap-1">
              <div className="h-1.5 w-14 bg-zinc-300 rounded-sm" />
              <div className="h-2 w-24 bg-amber-300 text-amber-950 font-bold px-1 rounded-sm text-[8px] flex items-center">
                Editable Contract
              </div>
              <div className="h-1.5 w-10 bg-zinc-300 rounded-sm" />
            </div>

            {/* Redaction box & signature stamp */}
            <div className="flex items-center justify-between pt-1">
              {/* Redacted bar */}
              <div className="h-2.5 w-16 bg-black rounded-xs flex items-center justify-center">
                <span className="text-[7px] text-white font-mono uppercase tracking-wider">REDACTED</span>
              </div>

              {/* Cursive Signature Stamp */}
              <div className="px-2 py-0.5 rounded border border-blue-400/40 bg-blue-50 text-blue-700 font-serif italic text-[10px] shadow-xs">
                ✍️ Verified Signature
              </div>
            </div>
          </div>

          {/* Bottom Tool Tag */}
          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500 pt-1">
            <span>In-Place Text Extraction</span>
            <span className="text-rose-400 font-semibold">100% Client-Side</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 2. PDF COMPRESSOR                                             */
    /* ------------------------------------------------------------- */
    case "pdf-compressor":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-zinc-300 font-semibold flex items-center gap-1">
              <Minimize2 className="w-3 h-3 text-rose-400" />
              Stream Optimizer
            </span>
            <span className="text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
              -75% Size Cut
            </span>
          </div>

          {/* Size Reduction Meter */}
          <div className="grid grid-cols-2 gap-2 my-auto">
            <div className="p-2 rounded-lg bg-white/[0.03] border border-white/10 text-center">
              <span className="text-[9px] font-mono text-zinc-500 block">BEFORE</span>
              <span className="text-sm font-mono font-bold text-rose-400 line-through decoration-rose-500/60">
                8.4 MB
              </span>
              <span className="text-[8px] text-zinc-500 block">Scanned PDF</span>
            </div>

            <div className="p-2 rounded-lg bg-emerald-500/[0.08] border border-emerald-500/30 text-center relative">
              <span className="text-[9px] font-mono text-emerald-400 block font-semibold">OPTIMIZED</span>
              <span className="text-sm font-mono font-bold text-emerald-300">
                2.1 MB
              </span>
              <span className="text-[8px] text-emerald-400/80 block">Vector Preserved</span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1">
            <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-emerald-400 to-teal-400" />
            </div>
            <div className="flex justify-between text-[9px] font-mono text-zinc-500">
              <span>Object Deduplication</span>
              <span className="text-emerald-400">Zero Artifacts</span>
            </div>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 3. WORD TO PDF                                                */
    /* ------------------------------------------------------------- */
    case "word-to-pdf":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-blue-400 font-semibold">DOCX ➔ Standard A4</span>
            <span className="text-zinc-500">Fast Transcode</span>
          </div>

          {/* Conversion Bridge */}
          <div className="flex items-center justify-between gap-2 my-auto px-1">
            {/* Word Card */}
            <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/25 flex flex-col items-center justify-center text-center w-24">
              <span className="w-6 h-6 rounded bg-blue-600 text-white font-bold text-xs flex items-center justify-center mb-1 shadow-sm">
                W
              </span>
              <span className="text-[9px] font-mono font-bold text-white truncate max-w-full">report.docx</span>
              <span className="text-[8px] text-zinc-400">Office Format</span>
            </div>

            {/* Transition Arrow */}
            <div className="flex flex-col items-center justify-center text-zinc-500">
              <div className="w-7 h-7 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-white">
                <ArrowRight className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
              </div>
              <span className="text-[8px] font-mono text-zinc-500 mt-1">Convert</span>
            </div>

            {/* PDF Card */}
            <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/25 flex flex-col items-center justify-center text-center w-24">
              <span className="w-6 h-6 rounded bg-rose-600 text-white font-bold text-xs flex items-center justify-center mb-1 shadow-sm">
                PDF
              </span>
              <span className="text-[9px] font-mono font-bold text-white truncate max-w-full">report.pdf</span>
              <span className="text-[8px] text-zinc-400">A4 Document</span>
            </div>
          </div>

          <div className="text-[9px] font-mono text-zinc-500 flex justify-between">
            <span>Automated Layout Wrap</span>
            <span className="text-blue-400">Typography Preserved</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 4. PDF TO WORD                                                */
    /* ------------------------------------------------------------- */
    case "pdf-to-word":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-rose-400 font-semibold">PDF ➔ Editable DOCX</span>
            <span className="text-zinc-500">Structure Extractor</span>
          </div>

          {/* Conversion Bridge */}
          <div className="flex items-center justify-between gap-2 my-auto px-1">
            {/* PDF Card */}
            <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/25 flex flex-col items-center justify-center text-center w-24">
              <span className="w-6 h-6 rounded bg-rose-600 text-white font-bold text-xs flex items-center justify-center mb-1 shadow-sm">
                PDF
              </span>
              <span className="text-[9px] font-mono font-bold text-white truncate max-w-full">invoice.pdf</span>
              <span className="text-[8px] text-zinc-400">Static Pages</span>
            </div>

            {/* Transition Arrow */}
            <div className="flex flex-col items-center justify-center text-zinc-500">
              <div className="w-7 h-7 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-white">
                <ArrowRight className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
              </div>
              <span className="text-[8px] font-mono text-zinc-500 mt-1">Extract</span>
            </div>

            {/* Word Card */}
            <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/25 flex flex-col items-center justify-center text-center w-24">
              <span className="w-6 h-6 rounded bg-blue-600 text-white font-bold text-xs flex items-center justify-center mb-1 shadow-sm">
                W
              </span>
              <span className="text-[9px] font-mono font-bold text-white truncate max-w-full">invoice.docx</span>
              <span className="text-[8px] text-emerald-400 font-semibold">Editable Text</span>
            </div>
          </div>

          <div className="text-[9px] font-mono text-zinc-500 flex justify-between">
            <span>Paragraphs &amp; Tables</span>
            <span className="text-emerald-400">Zero Cloud Upload</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 5. ALL-IN-ONE PDF SUITE                                       */
    /* ------------------------------------------------------------- */
    case "pdf-suite":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-rose-400 font-semibold flex items-center gap-1">
              <Layers className="w-3 h-3" />
              Complete PDF Toolbox
            </span>
            <span className="text-zinc-400 font-mono">11 Operations</span>
          </div>

          {/* Multi-page grid preview */}
          <div className="grid grid-cols-4 gap-1.5 my-auto">
            {[
              { title: "Merge", icon: "⎘", bg: "bg-rose-500/15 text-rose-300" },
              { title: "Split", icon: "✂", bg: "bg-blue-500/15 text-blue-300" },
              { title: "Watermark", icon: "◈", bg: "bg-amber-500/15 text-amber-300" },
              { title: "Rotate", icon: "↻", bg: "bg-purple-500/15 text-purple-300" }
            ].map((tool, idx) => (
              <div key={idx} className={`p-1.5 rounded-lg border border-white/10 text-center ${tool.bg}`}>
                <div className="text-xs font-bold mb-0.5">{tool.icon}</div>
                <div className="text-[8px] font-mono font-semibold truncate">{tool.title}</div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500 pt-1">
            <span>Merge, Split, Number, Watermark</span>
            <span className="text-rose-400 font-bold">All-In-One</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 6. IMAGE COMPRESSOR & RESIZER                                 */
    /* ------------------------------------------------------------- */
    case "image-resizer":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-purple-400 font-semibold">Resizer &amp; WebP Studio</span>
            <span className="text-emerald-400 font-bold font-mono">-82% KB</span>
          </div>

          {/* Resizing Bounding Box Mockup */}
          <div className="relative rounded-lg bg-gradient-to-br from-purple-950/40 via-purple-900/20 to-black border border-purple-500/30 p-2.5 my-auto flex items-center justify-between">
            {/* Corner handles */}
            <div className="absolute top-1 left-1 w-1.5 h-1.5 bg-purple-400 rounded-full" />
            <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-purple-400 rounded-full" />
            <div className="absolute bottom-1 left-1 w-1.5 h-1.5 bg-purple-400 rounded-full" />
            <div className="absolute bottom-1 right-1 w-1.5 h-1.5 bg-purple-400 rounded-full" />

            <div className="space-y-0.5">
              <div className="text-[10px] font-bold text-white font-mono">1920 × 1080 px</div>
              <div className="text-[8px] text-zinc-400 font-mono">JPG / PNG ➔ WebP Quality 80%</div>
            </div>

            <div className="px-2 py-1 rounded bg-purple-500/20 text-purple-300 font-mono text-[9px] font-bold border border-purple-500/30">
              Preset Ready
            </div>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
            <span>Instagram, YouTube, HD presets</span>
            <span className="text-purple-400">Lossless Alpha</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 7. UNIVERSAL FILE CONVERTER                                   */
    /* ------------------------------------------------------------- */
    case "file-converter":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-sky-400 font-semibold">Universal Media Transcoder</span>
            <span className="text-zinc-500">In-Browser</span>
          </div>

          {/* Transcode Dial Badges */}
          <div className="grid grid-cols-3 gap-2 my-auto">
            <div className="p-1.5 rounded-lg bg-sky-500/10 border border-sky-500/20 text-center">
              <span className="text-[9px] font-bold text-sky-300 block font-mono">MP4 ➔ MP3</span>
              <span className="text-[7px] text-zinc-400">Audio Rip</span>
            </div>
            <div className="p-1.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-center">
              <span className="text-[9px] font-bold text-purple-300 block font-mono">JPG ➔ PNG</span>
              <span className="text-[7px] text-zinc-400">Transparency</span>
            </div>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-center">
              <span className="text-[9px] font-bold text-emerald-300 block font-mono">CSV ➔ JSON</span>
              <span className="text-[7px] text-zinc-400">Data Parse</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
            <span>Zero file queues</span>
            <span className="text-sky-400 font-semibold">Instant CPU Transcode</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 8. BULK MAILER                                                */
    /* ------------------------------------------------------------- */
    case "bulk-mailer":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-cyan-400 font-semibold flex items-center gap-1">
              <Mail className="w-3 h-3" />
              Gmail API Campaigner
            </span>
            <span className="text-emerald-400 font-mono font-bold flex items-center gap-0.5">
              <Check className="w-2.5 h-2.5" /> OAuth2
            </span>
          </div>

          {/* Mini Email Mockup */}
          <div className="p-2 rounded-lg bg-white/[0.03] border border-white/10 space-y-1 my-auto">
            <div className="flex items-center justify-between text-[9px]">
              <span className="text-zinc-400 font-mono">To: <strong className="text-white">250 contacts (CSV)</strong></span>
              <span className="text-cyan-400 font-mono text-[8px] bg-cyan-500/10 px-1 py-0.5 rounded">Dynamic Tags</span>
            </div>
            <div className="text-[9px] text-zinc-300 truncate font-mono">
              Hi <span className="text-cyan-300 font-semibold">{"{name}"}</span>, loved what you built at <span className="text-cyan-300 font-semibold">{"{company}"}</span>!
            </div>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
            <span>Official Google Mail API</span>
            <span className="text-cyan-400">Zero SMTP walls</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 8.5 ATS RESUME BUILDER                                        */
    /* ------------------------------------------------------------- */
    case "resume-builder":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-emerald-400 font-semibold flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-400" />
              ATS Resume Builder
            </span>
            <span className="text-emerald-300 font-bold font-mono">99% ATS Pass</span>
          </div>

          {/* Mini Resume Canvas Sheet */}
          <div className="bg-white/95 text-zinc-900 rounded-lg p-2.5 shadow-md my-auto space-y-1.5">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-1">
              <div className="space-y-0.5">
                <div className="h-2 w-24 bg-zinc-900 rounded-sm font-bold" />
                <div className="h-1.5 w-16 bg-zinc-400 rounded-sm" />
              </div>
              <span className="px-1 py-0.5 rounded bg-emerald-500/10 text-emerald-700 font-mono font-bold text-[8px]">
                Harvard Standard
              </span>
            </div>
            <div className="space-y-1 pt-0.5">
              <div className="h-1.5 w-full bg-zinc-200 rounded-sm" />
              <div className="h-1.5 w-4/5 bg-zinc-200 rounded-sm" />
              <div className="flex items-center gap-1.5 pt-0.5">
                <span className="h-1 w-1 rounded-full bg-zinc-700" />
                <div className="h-1.5 w-2/3 bg-zinc-300 rounded-sm" />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
            <span>Clean Vector PDF</span>
            <span className="text-emerald-400 font-semibold">100% Free &amp; Private</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 9. RECRUITER & ATS MATCHER                                    */
    /* ------------------------------------------------------------- */
    case "recruiter-matcher":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-amber-400 font-semibold flex items-center gap-1">
              <Briefcase className="w-3 h-3" />
              ATS Score Engine
            </span>
            <span className="text-amber-300 font-bold font-mono">94% Overlap</span>
          </div>

          {/* ATS Gauge Card */}
          <div className="flex items-center justify-between gap-3 my-auto px-1">
            <div className="w-12 h-12 rounded-full border-2 border-amber-400/80 bg-amber-500/10 flex flex-col items-center justify-center shrink-0">
              <span className="text-xs font-bold font-mono text-amber-300">94%</span>
              <span className="text-[6px] font-mono text-amber-400/80 uppercase">Match</span>
            </div>

            <div className="flex-1 space-y-1">
              <div className="flex flex-wrap gap-1">
                <span className="px-1.5 py-0.5 rounded bg-white/10 text-white text-[8px] font-mono">React 19</span>
                <span className="px-1.5 py-0.5 rounded bg-white/10 text-white text-[8px] font-mono">TypeScript</span>
                <span className="px-1.5 py-0.5 rounded bg-white/10 text-white text-[8px] font-mono">Next.js</span>
              </div>
              <div className="text-[8px] font-mono text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-2.5 h-2.5" /> High Competency Fit
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
            <span>Keyword Gap Radar</span>
            <span className="text-amber-400">Pitch Generator</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 10. DOMAIN CHECKER                                            */
    /* ------------------------------------------------------------- */
    case "domain-checker":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-emerald-400 font-semibold flex items-center gap-1">
              <Globe className="w-3 h-3" />
              IANA RDAP Inspector
            </span>
            <span className="text-emerald-400 font-mono font-semibold">Active (200 OK)</span>
          </div>

          {/* Terminal WHOIS Card */}
          <div className="p-2 rounded-lg bg-black/60 border border-white/10 font-mono text-[9px] space-y-1 my-auto">
            <div className="flex items-center justify-between text-zinc-300">
              <span className="text-zinc-500">Domain:</span>
              <span className="text-white font-bold">toolout.online</span>
            </div>
            <div className="flex items-center justify-between text-zinc-400 text-[8px]">
              <span>Registrar: Cloudflare, Inc.</span>
              <span className="text-emerald-400">DNSSEC Valid</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
            <span>Authoritative WHOIS</span>
            <span className="text-emerald-400">Nameserver Lookup</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 11. OPENGRAPH SOCIAL PREVIEW                                  */
    /* ------------------------------------------------------------- */
    case "og-preview":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-teal-400 font-semibold">Social Card Studio</span>
            <span className="text-zinc-500">Twitter / Discord</span>
          </div>

          {/* Mini Card Preview */}
          <div className="p-2 rounded-lg bg-white/[0.03] border border-white/10 space-y-1 my-auto">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold text-white truncate max-w-[180px]">ToolOut — Online Tools Suite</span>
              <span className="text-[8px] font-mono text-zinc-400">1200 × 630</span>
            </div>
            <div className="text-[8px] text-zinc-400 truncate">
              Private client-side productivity tools for developers and creators.
            </div>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
            <span>Meta Tags Generator</span>
            <span className="text-teal-400">Copy HTML Meta</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 12. JSON TO TYPESCRIPT                                        */
    /* ------------------------------------------------------------- */
    case "json-to-ts":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-indigo-400 font-semibold flex items-center gap-1">
              <Code2 className="w-3 h-3" />
              JSON ➔ TypeScript
            </span>
            <span className="text-zinc-500 font-mono">Strict Types</span>
          </div>

          {/* Split Code Preview */}
          <div className="grid grid-cols-2 gap-2 my-auto font-mono text-[8px]">
            <div className="p-1.5 rounded bg-black/60 border border-white/10 text-zinc-400">
              <div className="text-zinc-500 mb-0.5">// Raw JSON</div>
              <div>&#123; "id": 1,</div>
              <div>&nbsp; "name": "App" &#125;</div>
            </div>
            <div className="p-1.5 rounded bg-indigo-950/30 border border-indigo-500/20 text-indigo-300">
              <div className="text-indigo-400 mb-0.5">// TS Interface</div>
              <div>interface App &#123;</div>
              <div>&nbsp; id: number;</div>
              <div>&#125;</div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
            <span>Deep Nesting Support</span>
            <span className="text-indigo-400 font-semibold">1-Click Copy</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 13. CODE PLAYGROUND                                           */
    /* ------------------------------------------------------------- */
    case "playground":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-indigo-400 font-semibold flex items-center gap-1">
              <Play className="w-3 h-3 fill-indigo-400" />
              Live Frontend Canvas
            </span>
            <span className="text-emerald-400 font-bold font-mono">HTML • CSS • JS</span>
          </div>

          {/* Mini Sandbox Canvas */}
          <div className="p-2 rounded-lg bg-black/60 border border-white/10 my-auto flex items-center justify-between gap-2">
            <div className="space-y-0.5 font-mono text-[8px] text-zinc-400">
              <span className="text-emerald-400">&lt;div class="badge"&gt;</span>
              <span className="text-white block pl-2">Hello World</span>
              <span className="text-emerald-400">&lt;/div&gt;</span>
            </div>

            <div className="px-2.5 py-1 rounded-md bg-white text-black font-bold text-[9px] shadow-sm">
              Live Preview
            </div>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
            <span>Real-time render</span>
            <span className="text-indigo-400">Sub-second execution</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 14. DEV UTILITIES & CRYPTO                                    */
    /* ------------------------------------------------------------- */
    case "dev-utils":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-cyan-400 font-semibold flex items-center gap-1">
              <Terminal className="w-3 h-3" />
              UUID &amp; SHA-256 Studio
            </span>
            <span className="text-zinc-500 font-mono">RFC 4122</span>
          </div>

          {/* Cryptographic stream mockup */}
          <div className="space-y-1.5 my-auto font-mono text-[8px]">
            <div className="p-1.5 rounded bg-black/60 border border-white/10 flex items-center justify-between text-zinc-300">
              <span className="text-zinc-500">UUID v4:</span>
              <span className="text-cyan-300 truncate max-w-[170px]">d3b07384-e22b-4d0f-8f8e-4a...</span>
            </div>
            <div className="p-1.5 rounded bg-black/60 border border-white/10 flex items-center justify-between text-zinc-300">
              <span className="text-zinc-500">SHA-256:</span>
              <span className="text-emerald-300 truncate max-w-[170px]">e3b0c44298fc1c149afbf4c899...</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
            <span>Base64 Encode/Decode</span>
            <span className="text-cyan-400 font-semibold">Web Crypto API</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 15. IRCTC RAIL RADAR                                          */
    /* ------------------------------------------------------------- */
    case "irctc":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-orange-400 font-semibold flex items-center gap-1">
              <Train className="w-3 h-3" />
              Live Rail Radar
            </span>
            <span className="text-emerald-400 font-mono font-bold">On Time (CNB ➔ NDLS)</span>
          </div>

          {/* Station Timeline Mockup */}
          <div className="p-2 rounded-lg bg-black/60 border border-white/10 font-mono text-[9px] my-auto space-y-1">
            <div className="flex items-center justify-between text-zinc-300">
              <span>12301 Rajdhani Express</span>
              <span className="text-[8px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400">Running</span>
            </div>
            <div className="flex items-center gap-2 text-[8px] text-zinc-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Next Halt: New Delhi Station (Platform 1)</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
            <span>PNR Confirmation Radar</span>
            <span className="text-orange-400">Official API</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 16. CUSTOM QR CODE GENERATOR                                  */
    /* ------------------------------------------------------------- */
    case "qr-code-generator":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-cyan-400 font-semibold flex items-center gap-1">
              <QrCode className="w-3 h-3" />
              Vector QR Studio
            </span>
            <span className="text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 font-mono text-[9px]">
              SVG &amp; PNG Export
            </span>
          </div>

          {/* Stylized QR Matrix Canvas */}
          <div className="flex items-center justify-center gap-4 my-auto">
            <div className="w-16 h-16 bg-white rounded-lg p-1.5 shadow-md flex flex-col justify-between relative">
              {/* Corner Eye 1 (Top-Left) */}
              <div className="flex justify-between">
                <div className="w-4 h-4 border-2 border-black rounded-xs flex items-center justify-center">
                  <div className="w-2 h-2 bg-black rounded-xs" />
                </div>
                <div className="w-4 h-4 border-2 border-black rounded-xs flex items-center justify-center">
                  <div className="w-2 h-2 bg-black rounded-xs" />
                </div>
              </div>

              {/* Center Dot Pattern & Center Badge */}
              <div className="flex justify-between items-center px-0.5">
                <div className="w-1.5 h-1.5 bg-black rounded-full" />
                <div className="w-4 h-4 rounded-xs bg-cyan-500 flex items-center justify-center text-[7px] text-black font-black">
                  T
                </div>
                <div className="w-1.5 h-1.5 bg-black rounded-full" />
              </div>

              {/* Corner Eye 3 (Bottom-Left) */}
              <div className="flex justify-between">
                <div className="w-4 h-4 border-2 border-black rounded-xs flex items-center justify-center">
                  <div className="w-2 h-2 bg-black rounded-xs" />
                </div>
                <div className="flex flex-col gap-0.5 justify-end">
                  <div className="w-2 h-1 bg-black rounded-xs" />
                  <div className="w-1 h-2 bg-black rounded-xs" />
                </div>
              </div>
            </div>

            <div className="space-y-1 text-[9px] font-mono text-zinc-400">
              <div className="flex items-center gap-1.5 text-zinc-200">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span>Wi-Fi, URL, vCard, Email</span>
              </div>
              <div className="text-[8px] text-zinc-500">Logo Overlay Ready</div>
              <div className="text-[8px] text-emerald-400 font-semibold">High Error Correction (H)</div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
            <span>Permanent Code Matrix</span>
            <span className="text-cyan-400 font-semibold">Zero Expiration</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 17. WORD COUNTER & TEXT STUDIO                                */
    /* ------------------------------------------------------------- */
    case "word-counter":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-purple-400 font-semibold flex items-center gap-1">
              <Type className="w-3 h-3" />
              Live Text Analyzer
            </span>
            <span className="text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20 font-mono text-[9px] flex items-center gap-1">
              <Clock className="w-2.5 h-2.5" />
              @ 200 WPM
            </span>
          </div>

          {/* Metrics Pill Grid */}
          <div className="grid grid-cols-3 gap-1.5 my-auto">
            <div className="p-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-center">
              <span className="text-[8px] font-mono text-zinc-500 block uppercase">Words</span>
              <span className="text-sm font-mono font-bold text-white tracking-tight">1,420</span>
            </div>
            <div className="p-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-center">
              <span className="text-[8px] font-mono text-zinc-500 block uppercase">Chars</span>
              <span className="text-sm font-mono font-bold text-emerald-400 tracking-tight">8,940</span>
            </div>
            <div className="p-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-center">
              <span className="text-[8px] font-mono text-zinc-500 block uppercase">Reading</span>
              <span className="text-sm font-mono font-bold text-amber-400 tracking-tight">7 min</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
            <span>Keyword Density Frequency</span>
            <span className="text-purple-400 font-semibold">100% Client-Side</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 18. FREE INVOICE & RECEIPT GENERATOR                          */
    /* ------------------------------------------------------------- */
    case "invoice-generator":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-amber-400 font-semibold flex items-center gap-1">
              <Receipt className="w-3 h-3" />
              Invoice Vector PDF
            </span>
            <span className="text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 font-mono text-[9px]">
              Print-to-PDF
            </span>
          </div>

          {/* Mini Invoice Slip */}
          <div className="p-2 rounded-lg bg-black/60 border border-white/10 font-mono text-[9px] my-auto space-y-1">
            <div className="flex items-center justify-between text-zinc-300">
              <span className="font-bold text-white"># INV-2026-001</span>
              <span className="text-zinc-500">Due: 14 Days</span>
            </div>
            <div className="flex items-center justify-between text-zinc-400 text-[8px] border-b border-white/5 pb-1">
              <span className="truncate max-w-[140px]">Software Engineering &amp; UI</span>
              <span className="text-zinc-200 font-bold">$2,500.00</span>
            </div>
            <div className="flex items-center justify-between text-amber-400 font-bold text-[10px] pt-0.5">
              <span>Total Due:</span>
              <span>$2,700.00 USD</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
            <span>Multi-Currency ($ € £ ₹)</span>
            <span className="text-amber-400 font-semibold">Zero Watermarks</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 19. ONLINE DIFF CHECKER                                       */
    /* ------------------------------------------------------------- */
    case "diff-checker":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-indigo-400 font-semibold flex items-center gap-1">
              <SplitSquareVertical className="w-3 h-3" />
              LCS Code Diff
            </span>
            <div className="flex items-center gap-1.5 font-mono text-[9px]">
              <span className="text-emerald-400">+8</span>
              <span className="text-rose-400">-3</span>
            </div>
          </div>

          {/* Mini Code Diff Snippet */}
          <div className="p-1.5 rounded-lg bg-black/70 border border-white/10 font-mono text-[8px] my-auto space-y-0.5 overflow-hidden">
            <div className="flex items-center gap-1.5 bg-rose-950/40 text-rose-300 px-1 py-0.5 rounded-xs">
              <span className="text-rose-500 font-bold">-</span>
              <span className="truncate">const tax = basePrice * 0.05;</span>
            </div>
            <div className="flex items-center gap-1.5 bg-emerald-950/40 text-emerald-300 px-1 py-0.5 rounded-xs">
              <span className="text-emerald-500 font-bold">+</span>
              <span className="truncate">const tax = calculateTax(subtotal);</span>
            </div>
            <div className="flex items-center gap-1.5 text-zinc-400 px-1">
              <span className="text-zinc-600"> </span>
              <span className="truncate">return subtotal + tax;</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
            <span>Split &amp; Unified Views</span>
            <span className="text-indigo-400 font-semibold">In-Browser RAM</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 20. PASSWORD GENERATOR                                        */
    /* ------------------------------------------------------------- */
    case "password-generator":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-emerald-400 font-semibold flex items-center gap-1">
              <KeyRound className="w-3 h-3" />
              CSPRNG Security
            </span>
            <span className="text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 font-mono text-[9px]">
              92 Bits Entropy
            </span>
          </div>

          {/* Mini Password Generator Display */}
          <div className="p-2 rounded-lg bg-black/60 border border-white/10 font-mono text-[9px] my-auto space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-emerald-300 font-bold tracking-wider text-[11px] select-all">
                k9#Xm$8Q!vL2*pZ
              </span>
              <span className="text-[8px] px-1 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-semibold">
                Strong
              </span>
            </div>
            <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
              <div className="w-full h-full bg-emerald-400 rounded-full" />
            </div>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
            <span>Diceware Passphrase Mode</span>
            <span className="text-emerald-400 font-semibold">Zero Cloud Logs</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 21. CASE CONVERTER                                            */
    /* ------------------------------------------------------------- */
    case "case-converter":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-purple-400 font-semibold flex items-center gap-1">
              <Type className="w-3 h-3" />
              Typography &amp; Code Case
            </span>
            <span className="text-zinc-400 font-mono text-[9px]">12 Formats</span>
          </div>

          {/* Transformation demo pills */}
          <div className="grid grid-cols-2 gap-1.5 my-auto text-[8px] font-mono">
            <div className="p-1 rounded bg-white/[0.03] border border-white/10 text-cyan-300 truncate">
              camelCaseCode
            </div>
            <div className="p-1 rounded bg-white/[0.03] border border-white/10 text-indigo-300 truncate">
              PascalCaseCode
            </div>
            <div className="p-1 rounded bg-white/[0.03] border border-white/10 text-emerald-300 truncate">
              kebab-case-slug
            </div>
            <div className="p-1 rounded bg-white/[0.03] border border-white/10 text-amber-300 truncate">
              TITLE CASE TEXT
            </div>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
            <span>1-Click Clipboard Export</span>
            <span className="text-purple-400 font-semibold">Instant Format</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 22. JSON FORMATTER & VALIDATOR                                */
    /* ------------------------------------------------------------- */
    case "json-formatter":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-white/[0.08]">
            <span className="text-indigo-400 font-semibold flex items-center gap-1">
              <FileJson className="w-3 h-3" />
              Syntax &amp; Tree View
            </span>
            <span className="text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 font-mono text-[9px] flex items-center gap-1">
              <CheckCircle2 className="w-2.5 h-2.5" />
              Valid JSON
            </span>
          </div>

          {/* Syntax Highlighted JSON Preview */}
          <div className="p-1.5 rounded-lg bg-black/70 border border-white/10 font-mono text-[8px] my-auto space-y-0.5 text-zinc-300">
            <span className="text-zinc-500">&#123;</span>
            <div className="pl-2">
              <span className="text-indigo-300">&quot;status&quot;</span>: <span className="text-emerald-400">200</span>,
              <br />
              <span className="text-indigo-300">&quot;mode&quot;</span>: <span className="text-cyan-300">&quot;client-side&quot;</span>
            </div>
            <span className="text-zinc-500">&#125;</span>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
            <span>2/4 Spaces &amp; Minify</span>
            <span className="text-indigo-400 font-semibold">Interactive Tree</span>
          </div>
        </div>
      );

    /* ------------------------------------------------------------- */
    /* 23. TERABOX LINK CONVERTER & DOWNLOADER                      */
    /* ------------------------------------------------------------- */
    case "terabox-downloader":
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#161224] to-[#0c0a14] border border-purple-500/20 p-3 relative overflow-hidden flex flex-col justify-between select-none">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pb-1 border-b border-purple-500/20">
            <span className="text-purple-300 font-semibold flex items-center gap-1">
              <Video className="w-3 h-3 text-purple-400" />
              Direct CDN Bypass
            </span>
            <span className="text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 font-mono text-[9px] flex items-center gap-1">
              <Zap className="w-2.5 h-2.5 text-emerald-400" />
              No App Required
            </span>
          </div>

          {/* Mini Streaming Video Canvas Preview */}
          <div className="p-2 rounded-lg bg-black/80 border border-purple-500/20 my-auto flex items-center justify-between gap-2 shadow-inner">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-md bg-purple-600/30 border border-purple-500/40 flex items-center justify-center flex-shrink-0">
                <Play className="w-3.5 h-3.5 text-purple-300 fill-purple-300" />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-bold text-white truncate">Video_Clip_1080p.mp4</p>
                <p className="text-[8px] font-mono text-zinc-400">450.2 MB • Full HD Stream</p>
              </div>
            </div>

            <span className="px-2 py-1 rounded bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold text-[8px] font-mono flex items-center gap-1 flex-shrink-0 shadow-xs">
              <Download className="w-2.5 h-2.5" />
              Fast DL
            </span>
          </div>

          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
            <span>IDM / cURL 16x Threads</span>
            <span className="text-purple-400 font-semibold">Web Player</span>
          </div>
        </div>
      );

    default:
      return (
        <div className="w-full h-36 rounded-xl bg-gradient-to-b from-[#141416] to-[#0c0c0e] border border-white/[0.08] p-3 flex items-center justify-center text-zinc-500 font-mono text-xs">
          ToolOut Platform Utility
        </div>
      );
  }
}
