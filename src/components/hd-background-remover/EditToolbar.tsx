"use client";

// The Select & Erase panel. Two brush modes (Erase / Restore) drive the
// non-destructive mask layers, a slider sets brush size, and Undo / Redo /
// Reset operate on the per-stroke history. Cancel reverts to the state from
// when the editor opened; Apply keeps the edits. "Smart AI Erase" is an honest,
// disabled stub — no generative model is wired, so it never fabricates output.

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
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 px-2 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/25 disabled:cursor-not-allowed disabled:opacity-40";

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
      className="p-5 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-4"
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-sky-400" /> Select &amp; Erase
        </h3>
        <span className="text-[11px] text-zinc-500">Original image stays untouched</span>
      </div>

      {/* Brush mode */}
      <div role="group" aria-label="Brush mode" className="grid grid-cols-2 gap-2">
        {MODES.map(({ id, label, icon: Icon }) => {
          const active = editTool === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setEditTool(id)}
              aria-pressed={active}
              className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors ${
                active
                  ? "border-white/40 bg-white/[0.06] text-white"
                  : "border-white/10 text-zinc-400 hover:border-white/25"
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          );
        })}
      </div>
      <p className="text-[11px] text-zinc-500">
        {editTool === "restore"
          ? "Paint back areas the cutout removed by mistake."
          : "Brush over anything left behind to erase it."}
      </p>

      {/* Brush size */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="brush-size" className="text-xs font-medium text-zinc-400">
            Brush size
          </label>
          <span className="text-xs text-zinc-300">{brushSize}px</span>
        </div>
        <input
          id="brush-size"
          type="range"
          min={MIN_BRUSH}
          max={MAX_BRUSH}
          value={brushSize}
          onChange={(e) => setBrushSize(Number(e.target.value))}
          className="w-full accent-sky-400"
        />
      </div>

      {/* History */}
      <div className="grid grid-cols-3 gap-2">
        <button type="button" onClick={onUndo} disabled={!canUndo} className={historyBtn}>
          <Undo2 className="w-3.5 h-3.5" /> Undo
        </button>
        <button type="button" onClick={onRedo} disabled={!canRedo} className={historyBtn}>
          <Redo2 className="w-3.5 h-3.5" /> Redo
        </button>
        <button
          type="button"
          onClick={onReset}
          disabled={!canUndo && !canRedo}
          className={historyBtn}
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* Smart AI Erase — honest, disabled stub */}
      <div className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-zinc-300 inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-zinc-500" /> Smart AI Erase
          </span>
          <span className="rounded-full border border-white/15 px-2 py-0.5 text-[10px] text-zinc-400">
            Soon
          </span>
        </div>
        <p className="mt-1 text-[11px] text-zinc-500">
          True object removal needs a generative model — it isn&apos;t wired up yet, so this
          stays disabled rather than faking a result.
        </p>
      </div>

      {/* Footer */}
      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-white/30"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onApply}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black transition-opacity hover:opacity-90"
        >
          Apply
        </button>
      </div>
    </div>
  );
}
