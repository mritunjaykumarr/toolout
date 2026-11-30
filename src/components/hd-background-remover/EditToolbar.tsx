"use client";

import {
  Eraser,
  Paintbrush,
  Undo2,
  Redo2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { MIN_BRUSH, MAX_BRUSH } from "@/utils/hd-background-remover/constants";
import type { EditTool } from "@/utils/hd-background-remover/types";

interface EditToolbarProps {
  editTool: EditTool;
  setEditTool: (t: EditTool) => void;
  brushSize: number;
  setBrushSize: (n: number) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
  onCancel: () => void;
  onApply: () => void;
}

const MODES: { id: "erase" | "restore"; label: string; icon: typeof Eraser }[] = [
  { id: "erase", label: "Erase", icon: Eraser },
  { id: "restore", label: "Restore", icon: Paintbrush },
];

const historyBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] px-2.5 py-2 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--border)] hover:bg-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer";

export default function EditToolbar({
  editTool,
  setEditTool,
  brushSize,
  setBrushSize,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onReset,
  onCancel,
  onApply,
}: EditToolbarProps) {
  return (
    <div
      role="group"
      aria-label="Select and erase tools"
      className="p-5 rounded-[18px] bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-4"
      style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h3 className="text-sm font-bold text-[var(--text)] flex items-center gap-2 m-0">
          <Sparkles className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
          <span>Select &amp; Erase</span>
        </h3>
        <span className="text-xs text-[var(--text-3)]">
          Original image stays untouched
        </span>
      </div>

      {/* Brush mode */}
      <div role="group" aria-label="Brush mode" className="grid grid-cols-2 gap-2.5">
        {MODES.map(({ id, label, icon: Icon }) => {
          const active = editTool === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setEditTool(id)}
              aria-pressed={active}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? "border-[var(--border)] bg-[var(--text)] text-[var(--bg)] shadow-[2px_2px_0_var(--shadow-hard)]"
                  : "border-[var(--border-soft)] bg-[var(--surface-2)] text-[var(--text-2)] hover:border-[var(--border)] hover:text-[var(--text)]"
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <p className="text-xs text-[var(--text-2)]">
        {editTool === "restore"
          ? "Paint back areas the cutout removed by mistake."
          : "Brush over anything left behind to erase it."}
      </p>

      {/* Brush size */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="brush-size"
            className="text-xs font-semibold text-[var(--text-2)]"
          >
            Brush size
          </label>
          <span className="text-xs font-mono font-bold text-[var(--text)]">
            {brushSize}px
          </span>
        </div>
        <input
          id="brush-size"
          type="range"
          min={MIN_BRUSH}
          max={MAX_BRUSH}
          value={brushSize}
          onChange={(e) => setBrushSize(Number(e.target.value))}
          className="w-full accent-[var(--accent)] cursor-pointer"
        />
      </div>

      {/* History */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className={historyBtn}
        >
          <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Undo</span>
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          className={historyBtn}
        >
          <Redo2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Redo</span>
        </button>
        <button
          type="button"
          onClick={onReset}
          disabled={!canUndo && !canRedo}
          className={historyBtn}
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* Smart AI Erase — honest, disabled stub */}
      <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--text)] inline-flex items-center gap-1.5">
            <Sparkles
              className="w-3.5 h-3.5 text-[var(--text-3)]"
              aria-hidden="true"
            />
            <span>Smart AI Erase</span>
          </span>
          <span className="rounded-full border border-[var(--border-soft)] bg-[var(--surface)] px-2 py-0.5 text-xs text-[var(--text-3)] font-mono">
            Soon
          </span>
        </div>
        <p className="mt-1 text-xs text-[var(--text-2)] leading-relaxed">
          True object removal needs a generative model — it isn&apos;t wired up yet, so this
          stays disabled rather than faking a result.
        </p>
      </div>

      {/* Footer */}
      <div className="flex gap-2.5 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="editorial-btn-secondary flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onApply}
          className="editorial-btn-primary flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold cursor-pointer"
        >
          Apply
        </button>
      </div>
    </div>
  );
}
