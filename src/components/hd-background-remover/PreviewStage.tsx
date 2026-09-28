"use client";

// The preview column — the result "hero". One aspect-ratio frame shrink-wraps
// the canvas so the "before" image and the "after" cutout always share the exact
// same box, scale, and framing (slider and side-by-side alike). It hosts the
// compare toggle + edit-history controls, the erase/restore brush overlay while
// editing, a compact success row, and the (unchanged) privacy note.

import {
  Scissors,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  Lock,
  Download,
  Undo2,
  Redo2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import EmptyState from "@/components/EmptyState";
import ProcessingOverlay from "./ProcessingOverlay";
import BeforeAfterSlider from "./BeforeAfterSlider";
import EditCanvasOverlay from "./EditCanvasOverlay";
import { CHECKER_STYLE } from "@/utils/hd-background-remover/constants";
import type { CompareMode, EditTool, Status } from "@/utils/hd-background-remover/types";

const iconBtn =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition-colors hover:border-white/25 disabled:cursor-not-allowed disabled:opacity-40";

const COMPARE_TABS: { id: CompareMode; label: string }[] = [
  { id: "slider", label: "Slider" },
  { id: "side", label: "Side by side" },
];
interface PreviewStageProps {
  status: Status;
  progress: number;
  error: string | null;
  busy: boolean;
  hasResult: boolean;
  originalUrl: string | null;
  dims: { w: number; h: number } | null;
  setPreviewCanvas: (el: HTMLCanvasElement | null) => void;
  // compare
  compareMode: CompareMode;
  setCompareMode: (m: CompareMode) => void;
  comparePos: number;
  setComparePos: (p: number) => void;
  // editing (brush overlay)
  editorOpen: boolean;
  editTool: EditTool;
  brushSize: number;
  onStrokeBegin: (x: number, y: number, radius: number) => void;
  onStrokeMove: (x: number, y: number, radius: number) => void;
  onStrokeEnd: () => void;
  // edit history (secondary toolbar group)
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onResetEdits: () => void;
  // quick actions
  onEdit: () => void;
  onDownload: () => void;
  onStartOver: () => void;
}
export default function PreviewStage({
  status,
  progress,
  error,
  busy,
  hasResult,
  originalUrl,
  dims,
  setPreviewCanvas,
  compareMode,
  setCompareMode,
  comparePos,
  setComparePos,
  editorOpen,
  editTool,
  brushSize,
  onStrokeBegin,
  onStrokeMove,
  onStrokeEnd,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onResetEdits,
  onEdit,
  onDownload,
  onStartOver,
}: PreviewStageProps) {
  // A frame whose aspect ratio matches the image, so the "before" and "after"
  // layers share one box (no letterboxing → the brush coordinate mapping stays
  // linear). maxWidth caps the on-screen height without distorting the ratio.
  const arStyle = dims
    ? {
        aspectRatio: `${dims.w} / ${dims.h}`,
        maxWidth: `calc(72vh * ${dims.w} / ${dims.h})`,
      }
    : undefined;

  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-5 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-4">
        {hasResult && !editorOpen && (
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div
              role="group"
              aria-label="Comparison view"
              className="inline-flex overflow-hidden rounded-lg border border-white/10"
            >
              {COMPARE_TABS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setCompareMode(id)}
                  aria-pressed={compareMode === id}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                    compareMode === id
                      ? "bg-white/[0.08] text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button type="button" onClick={onUndo} disabled={!canUndo} className={iconBtn} aria-label="Undo" title="Undo"><Undo2 className="w-4 h-4" /></button>
              <button type="button" onClick={onRedo} disabled={!canRedo} className={iconBtn} aria-label="Redo" title="Redo"><Redo2 className="w-4 h-4" /></button>
              <button type="button" onClick={onResetEdits} disabled={!canUndo && !canRedo} className={iconBtn} aria-label="Reset edits" title="Reset edits"><RotateCcw className="w-4 h-4" /></button>
              <span className="mx-1 h-5 w-px bg-white/10" aria-hidden />
              <button
                type="button"
                onClick={onStartOver}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-200"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Start over
              </button>
            </div>
          </div>
        )}
        {editorOpen && (
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />
            <span>
              Brushing{" "}
              <b className="text-zinc-200">{editTool === "restore" ? "Restore" : "Erase"}</b>{" "}
              — drag across the image. Switch modes, undo, or apply from the panel below.
            </span>
          </div>
        )}

        {!hasResult && !originalUrl && (
          <div className="flex min-h-[320px] items-center justify-center">
            <EmptyState
              icon={ImageIcon}
              title="Your cutout appears here"
              description="Upload an image and remove its background — the result previews in this panel, full size."
            />
          </div>
        )}
        {!hasResult && originalUrl && (
          <div
            className="relative mx-auto flex min-h-[280px] w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#0d0d0d]"
            style={arStyle}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={originalUrl}
              alt="Uploaded image"
              className={`absolute inset-0 h-full w-full object-contain transition-opacity ${
                busy ? "opacity-40" : "opacity-100"
              }`}
            />
            {busy && <ProcessingOverlay status={status} progress={progress} />}
          </div>
        )}

        {hasResult && editorOpen && (
          <div
            className="relative mx-auto w-full overflow-hidden rounded-xl border border-white/10"
            style={{ ...CHECKER_STYLE, ...arStyle }}
          >
            <canvas ref={setPreviewCanvas} className="absolute inset-0 h-full w-full" />
            {dims && (
              <EditCanvasOverlay
                imgW={dims.w}
                imgH={dims.h}
                brushSize={brushSize}
                editTool={editTool}
                onStrokeBegin={onStrokeBegin}
                onStrokeMove={onStrokeMove}
                onStrokeEnd={onStrokeEnd}
              />
            )}
          </div>
        )}
        {hasResult && !editorOpen && compareMode === "side" && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div
              className="relative mx-auto w-full overflow-hidden rounded-xl border border-white/10 bg-[#0d0d0d]"
              style={arStyle}
            >
              {originalUrl && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={originalUrl}
                    alt="Before"
                    className="absolute inset-0 h-full w-full object-contain"
                  />
                </>
              )}
              <span className="absolute left-2 top-2 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-200">
                Before
              </span>
            </div>
            <div
              className="relative mx-auto w-full overflow-hidden rounded-xl border border-white/10"
              style={{ ...CHECKER_STYLE, ...arStyle }}
            >
              <canvas ref={setPreviewCanvas} className="absolute inset-0 h-full w-full" />
              <span className="absolute left-2 top-2 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-200">
                After
              </span>
            </div>
          </div>
        )}

        {hasResult && !editorOpen && compareMode !== "side" && (
          <div
            className="relative mx-auto w-full overflow-hidden rounded-xl border border-white/10"
            style={{ ...CHECKER_STYLE, ...arStyle }}
          >
            <canvas ref={setPreviewCanvas} className="absolute inset-0 h-full w-full" />
            {compareMode === "slider" && originalUrl && (
              <BeforeAfterSlider originalUrl={originalUrl} pos={comparePos} onChange={setComparePos} />
            )}
          </div>
        )}
        {status === "error" && error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {hasResult && !editorOpen && status === "done" && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-sm text-zinc-300">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Background removed
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/30"
              >
                <Scissors className="h-3.5 w-3.5 text-sky-400" /> Edit
              </button>
              <button
                type="button"
                onClick={onDownload}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-black transition-opacity hover:opacity-90"
              >
                <Download className="h-3.5 w-3.5" /> Download
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-zinc-500">
        <Lock className="h-3.5 w-3.5 shrink-0" />
        Your image never leaves this device — removal runs entirely in your browser.
      </p>
    </div>
  );
}
