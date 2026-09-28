"use client";

// The manual-refine engine: owns the erase/restore mask layers, the derived
// effective alpha, brush state, and an undo/redo history of compact per-stroke
// rect slices (never flattened images). It mutates masks in refs and pushes the
// changed region to the subject through `applyRect` — the controller wires that
// to the compositor + a repaint. The UI only deals in begin/move/end +
// undo/redo/reset + open/apply/cancel.

import { useCallback, useRef, useState } from "react";
import {
  combineAlpha,
  combineAlphaRect,
  createMask,
  sliceRect,
  stampCircle,
  unionRect,
  writeRect,
} from "@/utils/hd-background-remover/masks";
import {
  DEFAULT_BRUSH,
  HISTORY_LIMIT,
} from "@/utils/hd-background-remover/constants";
import type {
  EditTool,
  Rect,
  StrokeCommand,
} from "@/utils/hd-background-remover/types";

type BrushTool = "erase" | "restore";
type ApplyRect = (alpha: Uint8ClampedArray, width: number, rect: Rect) => void;

export function useEditMasks(applyRect: ApplyRect) {
  const baseRef = useRef<Uint8ClampedArray | null>(null);
  const eraseRef = useRef<Uint8ClampedArray | null>(null);
  const restoreRef = useRef<Uint8ClampedArray | null>(null);
  const effectiveRef = useRef<Uint8ClampedArray | null>(null);
  const dimsRef = useRef<{ w: number; h: number } | null>(null);

  const undoRef = useRef<StrokeCommand[]>([]);
  const redoRef = useRef<StrokeCommand[]>([]);

  // Active-stroke bookkeeping.
  const strokingRef = useRef(false);
  const strokeToolRef = useRef<BrushTool>("erase");
  const strokeRectRef = useRef<Rect | null>(null);
  const backEraseRef = useRef<Uint8ClampedArray | null>(null);
  const backRestoreRef = useRef<Uint8ClampedArray | null>(null);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  // Editor-open snapshot, for Cancel (revert everything since the editor opened).
  const snapEraseRef = useRef<Uint8ClampedArray | null>(null);
  const snapRestoreRef = useRef<Uint8ClampedArray | null>(null);
  const snapUndoRef = useRef<StrokeCommand[]>([]);
  const snapRedoRef = useRef<StrokeCommand[]>([]);

  const [editTool, setEditTool] = useState<EditTool>("none");
  const [brushSize, setBrushSize] = useState(DEFAULT_BRUSH);
  const [editorOpen, setEditorOpen] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const syncFlags = useCallback(() => {
    setCanUndo(undoRef.current.length > 0);
    setCanRedo(redoRef.current.length > 0);
  }, []);
  // Recompute effective alpha for a rect and push it to the subject + repaint.
  const refresh = useCallback(
    (rect: Rect) => {
      const dims = dimsRef.current;
      const base = baseRef.current;
      const erase = eraseRef.current;
      const restore = restoreRef.current;
      const eff = effectiveRef.current;
      if (!dims || !base || !erase || !restore || !eff) return;
      combineAlphaRect(base, erase, restore, eff, dims.w, rect);
      applyRect(eff, dims.w, rect);
    },
    [applyRect],
  );

  // Lay down the dabs for one pointer sample, interpolating from the last point
  // so a fast drag stays continuous. Erase raises the erase layer and lowers the
  // restore layer (and vice-versa) so the latest stroke always wins.
  const stampAt = useCallback(
    (x: number, y: number, radius: number) => {
      const dims = dimsRef.current;
      const erase = eraseRef.current;
      const restore = restoreRef.current;
      if (!dims || !erase || !restore) return;
      const raise = strokeToolRef.current === "erase" ? erase : restore;
      const lower = strokeToolRef.current === "erase" ? restore : erase;

      let moveRect: Rect | null = null;
      const dab = (px: number, py: number) => {
        const r1 = stampCircle(raise, dims.w, dims.h, px, py, radius, 255, "max");
        const r2 = stampCircle(lower, dims.w, dims.h, px, py, radius, 255, "subtract");
        moveRect = unionRect(unionRect(moveRect, r1), r2);
      };

      const last = lastPtRef.current;
      if (last) {
        const dx = x - last.x;
        const dy = y - last.y;
        const dist = Math.hypot(dx, dy);
        const step = Math.max(1, radius * 0.35);
        const n = Math.max(1, Math.floor(dist / step));
        for (let i = 1; i <= n; i++) dab(last.x + (dx * i) / n, last.y + (dy * i) / n);
      } else {
        dab(x, y);
      }
      lastPtRef.current = { x, y };

      if (moveRect && (moveRect as Rect).w > 0) {
        strokeRectRef.current = unionRect(strokeRectRef.current, moveRect);
        refresh(moveRect);
      }
    },
    [refresh],
  );

  // Prepare fresh mask layers for a new model result.
  const initFor = useCallback(
    (base: Uint8ClampedArray, w: number, h: number) => {
      const n = w * h;
      baseRef.current = base;
      eraseRef.current = createMask(n);
      restoreRef.current = createMask(n);
      const eff = createMask(n);
      eff.set(base); // effective === base until the user paints
      effectiveRef.current = eff;
      dimsRef.current = { w, h };
      undoRef.current = [];
      redoRef.current = [];
      strokingRef.current = false;
      lastPtRef.current = null;
      setEditorOpen(false);
      setEditTool("none");
      syncFlags();
    },
    [syncFlags],
  );

  const clearEdits = useCallback(() => {
    baseRef.current = null;
    eraseRef.current = null;
    restoreRef.current = null;
    effectiveRef.current = null;
    dimsRef.current = null;
    undoRef.current = [];
    redoRef.current = [];
    strokingRef.current = false;
    lastPtRef.current = null;
    setEditorOpen(false);
    setEditTool("none");
    syncFlags();
  }, [syncFlags]);
  // --- stroke lifecycle (image-space coords + image-space radius) ---
  const strokeBegin = useCallback(
    (x: number, y: number, radius: number) => {
      const erase = eraseRef.current;
      const restore = restoreRef.current;
      if (!editorOpen || !erase || !restore) return;
      strokingRef.current = true;
      strokeToolRef.current = editTool === "restore" ? "restore" : "erase";
      strokeRectRef.current = null;
      lastPtRef.current = null;
      // Full backups so endStroke can slice the exact before-values for history.
      backEraseRef.current = erase.slice();
      backRestoreRef.current = restore.slice();
      stampAt(x, y, radius);
    },
    [editorOpen, editTool, stampAt],
  );

  const strokeMove = useCallback(
    (x: number, y: number, radius: number) => {
      if (!strokingRef.current) return;
      stampAt(x, y, radius);
    },
    [stampAt],
  );

  const strokeEnd = useCallback(() => {
    if (!strokingRef.current) return;
    strokingRef.current = false;
    lastPtRef.current = null;
    const rect = strokeRectRef.current;
    const backErase = backEraseRef.current;
    const backRestore = backRestoreRef.current;
    strokeRectRef.current = null;
    backEraseRef.current = null;
    backRestoreRef.current = null;
    const dims = dimsRef.current;
    const erase = eraseRef.current;
    const restore = restoreRef.current;
    if (!rect || rect.w === 0 || !backErase || !backRestore || !dims || !erase || !restore) {
      return;
    }
    undoRef.current.push({
      kind: "stroke",
      rect,
      eraseBefore: sliceRect(backErase, dims.w, rect),
      eraseAfter: sliceRect(erase, dims.w, rect),
      restoreBefore: sliceRect(backRestore, dims.w, rect),
      restoreAfter: sliceRect(restore, dims.w, rect),
    });
    if (undoRef.current.length > HISTORY_LIMIT) undoRef.current.shift();
    redoRef.current = [];
    syncFlags();
  }, [syncFlags]);
  // --- history ---
  const undo = useCallback(() => {
    const cmd = undoRef.current.pop();
    if (!cmd) return;
    const dims = dimsRef.current;
    const erase = eraseRef.current;
    const restore = restoreRef.current;
    if (!dims || !erase || !restore) return;
    writeRect(erase, dims.w, cmd.rect, cmd.eraseBefore);
    writeRect(restore, dims.w, cmd.rect, cmd.restoreBefore);
    redoRef.current.push(cmd);
    refresh(cmd.rect);
    syncFlags();
  }, [refresh, syncFlags]);

  const redo = useCallback(() => {
    const cmd = redoRef.current.pop();
    if (!cmd) return;
    const dims = dimsRef.current;
    const erase = eraseRef.current;
    const restore = restoreRef.current;
    if (!dims || !erase || !restore) return;
    writeRect(erase, dims.w, cmd.rect, cmd.eraseAfter);
    writeRect(restore, dims.w, cmd.rect, cmd.restoreAfter);
    undoRef.current.push(cmd);
    refresh(cmd.rect);
    syncFlags();
  }, [refresh, syncFlags]);

  // Zero both edit layers back to the raw model result. Not undoable.
  const resetEdits = useCallback(() => {
    const dims = dimsRef.current;
    const base = baseRef.current;
    const erase = eraseRef.current;
    const restore = restoreRef.current;
    const eff = effectiveRef.current;
    if (!dims || !base || !erase || !restore || !eff) return;
    erase.fill(0);
    restore.fill(0);
    eff.set(base);
    undoRef.current = [];
    redoRef.current = [];
    applyRect(eff, dims.w, { x: 0, y: 0, w: dims.w, h: dims.h });
    syncFlags();
  }, [applyRect, syncFlags]);
  // --- editor session (Apply keeps, Cancel reverts to the open-time snapshot) ---
  const openEditor = useCallback((tool: BrushTool) => {
    const erase = eraseRef.current;
    const restore = restoreRef.current;
    if (!erase || !restore) return;
    snapEraseRef.current = erase.slice();
    snapRestoreRef.current = restore.slice();
    snapUndoRef.current = undoRef.current.slice();
    snapRedoRef.current = redoRef.current.slice();
    setEditTool(tool);
    setEditorOpen(true);
  }, []);

  const applyEdits = useCallback(() => {
    // Edits were committed live to the masks + subject; just drop the snapshot.
    snapEraseRef.current = null;
    snapRestoreRef.current = null;
    snapUndoRef.current = [];
    snapRedoRef.current = [];
    setEditorOpen(false);
    setEditTool("none");
  }, []);

  const cancelEdits = useCallback(() => {
    const dims = dimsRef.current;
    const base = baseRef.current;
    const erase = eraseRef.current;
    const restore = restoreRef.current;
    const eff = effectiveRef.current;
    const snapE = snapEraseRef.current;
    const snapR = snapRestoreRef.current;
    if (dims && base && erase && restore && eff && snapE && snapR) {
      erase.set(snapE);
      restore.set(snapR);
      combineAlpha(base, erase, restore, eff);
      applyRect(eff, dims.w, { x: 0, y: 0, w: dims.w, h: dims.h });
    }
    undoRef.current = snapUndoRef.current;
    redoRef.current = snapRedoRef.current;
    snapEraseRef.current = null;
    snapRestoreRef.current = null;
    snapUndoRef.current = [];
    snapRedoRef.current = [];
    setEditorOpen(false);
    setEditTool("none");
    syncFlags();
  }, [applyRect, syncFlags]);

  return {
    editTool,
    setEditTool,
    brushSize,
    setBrushSize,
    editorOpen,
    openEditor,
    applyEdits,
    cancelEdits,
    strokeBegin,
    strokeMove,
    strokeEnd,
    undo,
    redo,
    resetEdits,
    canUndo,
    canRedo,
    initFor,
    clearEdits,
  };
}
