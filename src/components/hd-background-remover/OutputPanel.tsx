"use client";

// Export controls: format (PNG/WebP/JPG), quality for lossy formats, output
// resolution (1x/2x/4x), plus Download and (where supported) Copy. Everything
// runs off the retained subject canvas via the controller — no model re-run.

import { useState, useSyncExternalStore } from "react";
import { Download, Copy, Check } from "lucide-react";
import { canCopyImages } from "@/utils/hd-background-remover/download";
import type { ExportScale, OutputFormat } from "@/utils/hd-background-remover/types";

interface OutputPanelProps {
  outputFormat: OutputFormat;
  setOutputFormat: (f: OutputFormat) => void;
  quality: number;
  setQuality: (q: number) => void;
  exportScale: ExportScale;
  setExportScale: (s: ExportScale) => void;
  onDownload: () => void;
  onCopy: () => Promise<boolean>;
}

const FORMAT_NOTE: Record<OutputFormat, string> = {
  png: "PNG keeps a transparent background.",
  webp: "WebP keeps transparency at a smaller size.",
  jpg: "JPG has no transparency — a solid background is added.",
};

const SCALES: ExportScale[] = [1, 2, 4];

export default function OutputPanel({
  outputFormat,
  setOutputFormat,
  quality,
  setQuality,
  exportScale,
  setExportScale,
  onDownload,
  onCopy,
}: OutputPanelProps) {
  // Clipboard image support is Chromium-forward. Read it through
  // useSyncExternalStore so SSR and the first client render both see `false`
  // (no hydration mismatch) and the real capability is adopted after mount —
  // without a setState-in-effect.
  const canCopy = useSyncExternalStore(
    () => () => {},
    () => canCopyImages(),
    () => false,
  );
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await onCopy();
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-5">
      <h2 className="text-sm font-semibold text-white flex items-center gap-2">
        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-white/10 text-[11px] text-zinc-300">
          3
        </span>
        Export
      </h2>

      {/* Format */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-zinc-400">Download format</label>
        <div className="grid grid-cols-3 gap-2">
          {(["png", "webp", "jpg"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setOutputFormat(f)}
              aria-pressed={outputFormat === f}
              className={`rounded-lg border px-3 py-2 text-xs font-medium uppercase transition-colors ${
                outputFormat === f
                  ? "border-white/40 bg-white/[0.06] text-white"
                  : "border-white/10 text-zinc-400 hover:border-white/25"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-zinc-500">{FORMAT_NOTE[outputFormat]}</p>
      </div>

      {/* Quality (lossy only) */}
      {outputFormat !== "png" && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-zinc-400">Quality</label>
            <span className="text-xs text-zinc-300">{quality}%</span>
          </div>
          <input
            type="range"
            min={40}
            max={100}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full accent-white"
          />
        </div>
      )}

      {/* Resolution */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-zinc-400">Resolution</label>
        <div className="grid grid-cols-3 gap-2">
          {SCALES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setExportScale(s)}
              aria-pressed={exportScale === s}
              className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                exportScale === s
                  ? "border-white/40 bg-white/[0.06] text-white"
                  : "border-white/10 text-zinc-400 hover:border-white/25"
              }`}
            >
              {s}×
            </button>
          ))}
        </div>
        <p className="text-[11px] text-zinc-500">
          Upscales the export; very large sizes are clamped to keep your browser
          responsive.
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={onDownload}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-black transition-opacity hover:opacity-90"
        >
          <Download className="w-4 h-4" /> Download
        </button>
        {canCopy && (
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-3 text-sm font-medium text-zinc-200 transition-colors hover:border-white/30"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" /> Copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" /> Copy
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
