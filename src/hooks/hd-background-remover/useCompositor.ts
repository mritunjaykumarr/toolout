// Owns the off-screen subject cutout (a canvas kept in a ref so rebuilding it
// never re-renders React) plus its backing ImageData (so mask edits can rewrite
// alpha per dirty-rect without a canvas read-back), and drives the pure
// compositor. rebuildSubject runs once per model result; recomposite and
// updateSubjectAlphaRect then run with no model involved.

import { useCallback, useRef } from "react";
import {
  buildSubjectData,
  applyAlphaRect,
  composite,
  exportComposite,
} from "@/utils/hd-background-remover/compositor";
import type {
  BgSpec,
  ExportOptions,
  Rect,
} from "@/utils/hd-background-remover/types";

export function useCompositor() {
  const subjectRef = useRef<HTMLCanvasElement | null>(null);
  const subjectDataRef = useRef<ImageData | null>(null);

  const rebuildSubject = useCallback(
    (
      source: CanvasImageSource,
      width: number,
      height: number,
      alpha: Uint8ClampedArray,
    ) => {
      const { canvas, data } = buildSubjectData(source, width, height, alpha);
      subjectRef.current = canvas;
      subjectDataRef.current = data;
    },
    [],
  );

  // Rewrite one rect of the subject's alpha (used by the erase/restore brush).
  const updateSubjectAlphaRect = useCallback(
    (alpha: Uint8ClampedArray, width: number, rect: Rect) => {
      if (!subjectRef.current || !subjectDataRef.current) return;
      applyAlphaRect(subjectRef.current, subjectDataRef.current, alpha, width, rect);
    },
    [],
  );

  const recomposite = useCallback(
    (target: HTMLCanvasElement | null, spec: BgSpec, width: number, height: number) => {
      if (!target || !subjectRef.current) return;
      composite(target, subjectRef.current, spec, width, height);
    },
    [],
  );

  const exportBlob = useCallback(
    (spec: BgSpec, opts: ExportOptions): Promise<Blob> => {
      if (!subjectRef.current) throw new Error("Nothing to export yet.");
      return exportComposite(subjectRef.current, spec, opts);
    },
    [],
  );

  const clearSubject = useCallback(() => {
    subjectRef.current = null;
    subjectDataRef.current = null;
  }, []);

  return {
    subjectRef,
    rebuildSubject,
    updateSubjectAlphaRect,
    recomposite,
    exportBlob,
    clearSubject,
  };
}
