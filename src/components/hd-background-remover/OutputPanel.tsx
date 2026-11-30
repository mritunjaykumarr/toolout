"use client";

import { useState, useSyncExternalStore } from "react";
import { Download, Copy, Check } from "lucide-react";
import { StepHeader } from "@/components/tool-shell";
import { canCopyImages } from "@/utils/hd-background-remover/download";
import type {
  ExportScale,
  OutputFormat,
} from "@/utils/hd-background-remover/types";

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
  const canCopy = useSyncExternalStore(
    () => () => {},
    () => canCopyImages(),
    () => false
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
    <div
      className="p-5 sm:p-6 rounded-[18px] bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-5"
      style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
    >
      <StepHeader step={3} title="Export Cutout" subtitle="Instant save" />

      {/* Format */}
      <div className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-2)] block">
          Download format
        </span>
        <div className="grid grid-cols-3 gap-2">
          {(["png", "webp", "jpg"] as const).map((f) => {
            const active = outputFormat === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setOutputFormat(f)}
                aria-pressed={active}
                className={`rounded-xl border-[1.5px] px-3 py-2 text-xs font-semibold uppercase transition-all cursor-pointer ${
                  active
                    ? "border-[var(--border)] bg-[var(--text)] text-[var(--bg)] shadow-[2px_2px_0_var(--shadow-hard)]"
                    : "border-[var(--border-soft)] bg-[var(--surface-2)] text-[var(--text-2)] hover:border-[var(--border)] hover:text-[var(--text)]"
                }`}
              >
                {f}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-[var(--text-2)]">
          {FORMAT_NOTE[outputFormat]}
        </p>
      </div>

      {/* Quality (lossy only) */}
      {outputFormat !== "png" && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="export-quality-range"
              className="text-xs font-semibold uppercase tracking-wider text-[var(--text-2)]"
            >
              Quality
            </label>
            <span className="text-xs font-mono font-bold text-[var(--text)]">
              {quality}%
            </span>
          </div>
          <input
            id="export-quality-range"
            type="range"
            min={40}
            max={100}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full accent-[var(--accent)] cursor-pointer"
          />
        </div>
      )}

      {/* Resolution */}
      <div className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-2)] block">
          Resolution
        </span>
        <div className="grid grid-cols-3 gap-2">
          {SCALES.map((s) => {
            const active = exportScale === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setExportScale(s)}
                aria-pressed={active}
                className={`rounded-xl border-[1.5px] px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? "border-[var(--border)] bg-[var(--text)] text-[var(--bg)] shadow-[2px_2px_0_var(--shadow-hard)]"
                    : "border-[var(--border-soft)] bg-[var(--surface-2)] text-[var(--text-2)] hover:border-[var(--border)] hover:text-[var(--text)]"
                }`}
              >
                {s}×
              </button>
            );
          })}
        </div>
        <p className="text-xs text-[var(--text-2)]">
          Upscales the export; very large sizes are clamped to keep your browser responsive.
        </p>
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={onDownload}
          className="editorial-btn-primary flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold cursor-pointer"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Download</span>
        </button>
        {canCopy && (
          <button
            type="button"
            onClick={handleCopy}
            className="editorial-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold cursor-pointer"
          >
            {copied ? (
              <>
                <Check
                  className="w-4 h-4 text-[var(--success)]"
                  aria-hidden="true"
                />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
