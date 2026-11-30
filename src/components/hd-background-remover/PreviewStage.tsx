"use client";

import {
  Scissors,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  Download,
  Undo2,
  Redo2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { PrivacyNote } from "@/components/tool-shell";
import ProcessingOverlay from "./ProcessingOverlay";
import BeforeAfterSlider from "./BeforeAfterSlider";
import EditCanvasOverlay from "./EditCanvasOverlay";
import { CHECKER_STYLE } from "@/utils/hd-background-remover/constants";
import type {
  CompareMode,
  EditTool,
  Status,
} from "@/utils/hd-background-remover/types";

const iconBtn =
  "inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] text-[var(--text)] transition-colors hover:border-[var(--border)] hover:bg-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer";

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
  compareMode: CompareMode;
  setCompareMode: (m: CompareMode) => void;
  comparePos: number;
  setComparePos: (p: number) => void;
  editorOpen: boolean;
  editTool: EditTool;
  brushSize: number;
  onStrokeBegin: (x: number, y: number, radius: number) => void;
  onStrokeMove: (x: number, y: number, radius: number) => void;
  onStrokeEnd: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onResetEdits: () => void;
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
  const arStyle = dims
    ? {
        aspectRatio: `${dims.w} / ${dims.h}`,
        maxWidth: `calc(72vh * ${dims.w} / ${dims.h})`,
      }
    : undefined;

  return (
    <div className="space-y-4">
      <div
        className="p-4 sm:p-5 rounded-[18px] bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-4"
        style={{ boxShadow: "5px 5px 0 var(--shadow-hard)" }}
      >
        {hasResult && !editorOpen && (
          <div className="flex items-center justify-between gap-2 flex-wrap pb-3 border-b border-[var(--border-soft)]">
            <div
              role="group"
              aria-label="Comparison view"
              className="inline-flex overflow-hidden rounded-xl border-[1.5px] border-[var(--border)] bg-[var(--surface-2)]"
            >
              {COMPARE_TABS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setCompareMode(id)}
                  aria-pressed={compareMode === id}
                  className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    compareMode === id
                      ? "bg-[var(--text)] text-[var(--bg)]"
                      : "text-[var(--text-2)] hover:text-[var(--text)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                className={iconBtn}
                aria-label="Undo"
                title="Undo"
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onRedo}
                disabled={!canRedo}
                className={iconBtn}
                aria-label="Redo"
                title="Redo"
              >
                <Redo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onResetEdits}
                disabled={!canUndo && !canRedo}
                className={iconBtn}
                aria-label="Reset edits"
                title="Reset edits"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <span
                className="mx-1 h-5 w-px bg-[var(--border-soft)]"
                aria-hidden
              />
              <button
                type="button"
                onClick={onStartOver}
                className="editorial-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Start over</span>
              </button>
            </div>
          </div>
        )}

        {editorOpen && (
          <div className="flex items-center gap-2 text-xs text-[var(--text-2)] bg-[var(--surface-2)] p-3 rounded-xl border border-[var(--border-soft)]">
            <Sparkles
              className="w-4 h-4 text-[var(--accent)] shrink-0"
              aria-hidden="true"
            />
            <span>
              Brushing{" "}
              <strong className="text-[var(--text)]">
                {editTool === "restore" ? "Restore" : "Erase"}
              </strong>{" "}
              — drag across the image. Switch modes, undo, or apply from the panel below.
            </span>
          </div>
        )}

        {!hasResult && !originalUrl && (
          <div className="w-full">
            <EmptyState
              icon={ImageIcon}
              badge="Live Cutout Stage"
              title="Your cutout appears here"
              description="Upload an image and remove its background — the result previews in this panel, full size."
            />
          </div>
        )}

        {!hasResult && originalUrl && (
          <div
            className="relative mx-auto flex min-h-[280px] w-full items-center justify-center overflow-hidden rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface-2)]"
            style={arStyle}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={originalUrl}
              alt="Uploaded image"
              className={`absolute inset-0 h-full w-full object-contain transition-opacity ${
                busy ? "opacity-35" : "opacity-100"
              }`}
            />
            {busy && <ProcessingOverlay status={status} progress={progress} />}
          </div>
        )}

        {hasResult && editorOpen && (
          <div
            className="relative mx-auto w-full overflow-hidden rounded-2xl border-[1.5px] border-[var(--border)]"
            style={{ ...CHECKER_STYLE, ...arStyle }}
          >
            <canvas
              ref={setPreviewCanvas}
              className="absolute inset-0 h-full w-full"
            />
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
              className="relative mx-auto w-full overflow-hidden rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface-2)]"
              style={arStyle}
            >
              {originalUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={originalUrl}
                  alt="Before"
                  className="absolute inset-0 h-full w-full object-contain"
                />
              )}
              <span className="absolute left-2.5 top-2.5 rounded-md bg-[var(--surface)] border border-[var(--border)] px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-[var(--text)]">
                Before
              </span>
            </div>
            <div
              className="relative mx-auto w-full overflow-hidden rounded-2xl border-[1.5px] border-[var(--border)]"
              style={{ ...CHECKER_STYLE, ...arStyle }}
            >
              <canvas
                ref={setPreviewCanvas}
                className="absolute inset-0 h-full w-full"
              />
              <span className="absolute left-2.5 top-2.5 rounded-md bg-[var(--surface)] border border-[var(--border)] px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-[var(--text)]">
                After
              </span>
            </div>
          </div>
        )}

        {hasResult && !editorOpen && compareMode !== "side" && (
          <div
            className="relative mx-auto w-full overflow-hidden rounded-2xl border-[1.5px] border-[var(--border)]"
            style={{ ...CHECKER_STYLE, ...arStyle }}
          >
            <canvas
              ref={setPreviewCanvas}
              className="absolute inset-0 h-full w-full"
            />
            {compareMode === "slider" && originalUrl && (
              <BeforeAfterSlider
                originalUrl={originalUrl}
                pos={comparePos}
                onChange={setComparePos}
              />
            )}
          </div>
        )}

        {status === "error" && error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--danger-soft)] p-3.5 text-sm font-medium text-[var(--danger)]"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        )}

        {hasResult && !editorOpen && status === "done" && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-soft)]">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text)]">
              <CheckCircle2
                className="h-4 w-4 text-[var(--success)]"
                aria-hidden="true"
              />
              <span>Background removed</span>
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onEdit}
                className="editorial-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
              >
                <Scissors
                  className="h-3.5 w-3.5 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={onDownload}
                className="editorial-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <PrivacyNote
        runsInBrowser={true}
        customText="Your image never leaves this device — AI matting runs entirely in your browser via WebGPU/WASM."
      />
    </div>
  );
}
