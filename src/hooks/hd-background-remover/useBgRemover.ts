"use client";

// Controller for the HD Background Remover V2. Holds the small UI state, keeps
// the source pixels + alpha mask in refs (so a background change recomposites
// with no model re-run), and exposes the actions the panels call.

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import confetti from "canvas-confetti";
import { useMattingEngine } from "./useMattingEngine";
import { useCompositor } from "./useCompositor";
import { useEditMasks } from "./useEditMasks";
import {
  triggerDownload,
  copyBlobToClipboard,
  exportFileName,
} from "@/utils/hd-background-remover/download";
import { clampExportScale } from "@/utils/hd-background-remover/geometry";
import {
  MAX_UPLOAD_BYTES,
  DEFAULT_QUALITY,
  DEFAULT_CUSTOM_COLOR,
  TRANSPARENT_BG,
} from "@/utils/hd-background-remover/constants";
import type {
  BgSpec,
  CompareMode,
  ExportScale,
  OutputFormat,
  Rect,
  Status,
} from "@/utils/hd-background-remover/types";

export type UseBgRemover = ReturnType<typeof useBgRemover>;

export function useBgRemover() {
  // Destructure the stable (useCallback) members so effects/actions can depend
  // on them directly without the hook's return-object identity churning.
  const { run } = useMattingEngine();
  const { rebuildSubject, updateSubjectAlphaRect, recomposite, exportBlob, clearSubject } =
    useCompositor();

  // Small, serializable UI state.
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [hasResult, setHasResult] = useState(false);
  // Native image dimensions, mirrored into state so the preview can size its
  // aspect-ratio frame (the ref copy drives the imperative canvas work).
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);

  const [bgSpec, setBgSpec] = useState<BgSpec>(TRANSPARENT_BG);
  const [customColor, setCustomColor] = useState(DEFAULT_CUSTOM_COLOR);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("png");
  const [quality, setQuality] = useState(DEFAULT_QUALITY);
  const [exportScale, setExportScale] = useState<ExportScale>(1);
  const [compareMode, setCompareMode] = useState<CompareMode>("off");
  const [comparePos, setComparePos] = useState(50);

  // Heavy, mutable state kept in refs so mutations never trigger a re-render.
  const sourceUrlRef = useRef<string | null>(null);
  const sourceBitmapRef = useRef<ImageBitmap | null>(null);
  const baseMaskRef = useRef<Uint8ClampedArray | null>(null);
  const dimsRef = useRef<{ w: number; h: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  // Live mirrors read by the edit-brush applyRect (a stable callback) so a
  // background or canvas change never re-creates it (which would churn the
  // whole edit hook mid-stroke).
  const bgSpecRef = useRef<BgSpec>(bgSpec);
  const previewElRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    bgSpecRef.current = bgSpec;
  }, [bgSpec]);

  // The visible preview canvas, tracked in state so the recomposite effect
  // re-runs when it mounts (or remounts on a compare-layout switch).
  const [previewCanvasEl, setPreviewCanvasEl] = useState<HTMLCanvasElement | null>(null);
  const setPreviewCanvas = useCallback((el: HTMLCanvasElement | null) => {
    previewElRef.current = el;
    setPreviewCanvasEl(el);
  }, []);

  // Bumped whenever the subject cutout is rebuilt, to drive the effect below.
  const [subjectVersion, setSubjectVersion] = useState(0);

  const busy = status === "loading" || status === "processing";

  // Recomposite whenever the canvas mounts, the subject is rebuilt, or the
  // background changes. This is the only place the visible canvas is drawn.
  useEffect(() => {
    if (!hasResult) return;
    const dims = dimsRef.current;
    if (!dims) return;
    recomposite(previewCanvasEl, bgSpec, dims.w, dims.h);
  }, [previewCanvasEl, subjectVersion, bgSpec, hasResult, recomposite]);

  // Apply one dirty-rect of freshly-combined alpha to the retained subject
  // cutout and repaint the visible preview over the current background. Stable
  // identity (reads live values from refs) so the edit hook never churns.
  const applyEditRect = useCallback(
    (alpha: Uint8ClampedArray, width: number, rect: Rect) => {
      updateSubjectAlphaRect(alpha, width, rect);
      const d = dimsRef.current;
      if (d) recomposite(previewElRef.current, bgSpecRef.current, d.w, d.h);
    },
    [updateSubjectAlphaRect, recomposite],
  );

  // The manual erase/restore engine. It owns the edit mask layers + history and
  // pushes changes back through applyEditRect.
  const edit = useEditMasks(applyEditRect);
  // Stable methods pulled out so the load/remove/reset callbacks don't re-create
  // on every render (the `edit` object identity churns, its methods don't).
  const { clearEdits: clearEditMasks, initFor: initEditMasks } = edit;

  // Release the object URL + decoded bitmap for the currently-loaded image.
  const releaseSource = useCallback(() => {
    if (sourceUrlRef.current) URL.revokeObjectURL(sourceUrlRef.current);
    sourceUrlRef.current = null;
    sourceBitmapRef.current?.close();
    sourceBitmapRef.current = null;
    baseMaskRef.current = null;
    dimsRef.current = null;
    clearSubject();
  }, [clearSubject]);

  // Revoke everything on unmount so we never leak the last image.
  useEffect(() => releaseSource, [releaseSource]);

  // Load a chosen file: validate, reset prior result, keep an object URL (for
  // matting + the "before" image) and a decoded bitmap (for the cutout).
  const loadImageFile = useCallback(
    async (file: File) => {
      setError(null);
      if (!file.type.startsWith("image/")) {
        setError("Please choose an image file (JPG, PNG, or WebP).");
        return;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        setError("Image is larger than 20 MB. Please choose a smaller file.");
        return;
      }
      releaseSource();
      setHasResult(false);
      setStatus("idle");
      setProgress(0);
      setCompareMode("off");
      setComparePos(50);
      setSubjectVersion(0);
      setDims(null);
      clearEditMasks();

      const url = URL.createObjectURL(file);
      sourceUrlRef.current = url;
      setOriginalUrl(url);
      setFileName(file.name);
      try {
        const bitmap = await createImageBitmap(file);
        sourceBitmapRef.current = bitmap;
        dimsRef.current = { w: bitmap.width, h: bitmap.height };
        setDims({ w: bitmap.width, h: bitmap.height });
      } catch {
        setError("This image couldn't be read. Please try a different file.");
      }
    },
    [releaseSource, clearEditMasks],
  );

  const handleInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) loadImageFile(file);
    },
    [loadImageFile],
  );

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files?.[0];
      if (file) loadImageFile(file);
    },
    [loadImageFile],
  );

  // Run the model, retain the mask, and build the reusable subject cutout.
  const removeBackground = useCallback(async () => {
    const url = sourceUrlRef.current;
    const bitmap = sourceBitmapRef.current;
    if (!url || !bitmap) return;
    setError(null);
    setStatus("loading");
    setProgress(0);
    try {
      const { baseMask, width, height } = await run(
        url,
        (p) => setProgress(p),
        (phase) => setStatus(phase),
      );
      baseMaskRef.current = baseMask;
      dimsRef.current = { w: width, h: height };
      setDims({ w: width, h: height });
      rebuildSubject(bitmap, width, height, baseMask);
      initEditMasks(baseMask, width, height);
      setSubjectVersion((v) => v + 1);
      setHasResult(true);
      setStatus("done");
      // Slider is the default comparison experience once a result exists.
      setCompareMode("slider");
      setComparePos(50);
      confetti({ particleCount: 70, spread: 72, origin: { y: 0.6 } });
    } catch (err) {
      console.error(err);
      const raw = err instanceof Error && err.message ? err.message : "";
      const lower = raw.toLowerCase();
      const outOfMemory =
        lower.includes("bad_alloc") ||
        lower.includes("out of memory") ||
        lower.includes("oom") ||
        lower.includes("allocation");
      setError(
        outOfMemory
          ? "Your device ran out of memory for this image. Try a smaller image, or close some other browser tabs and try again."
          : raw || "Something went wrong while removing the background. Please try again.",
      );
      setStatus("error");
    }
  }, [run, rebuildSubject, initEditMasks]);

  // Background helpers (Phase 1 handles transparent + solid colour).
  const setTransparent = useCallback(() => setBgSpec(TRANSPARENT_BG), []);
  const setColor = useCallback(
    (color: string) => setBgSpec({ type: "color", color }),
    [],
  );
  const setCustom = useCallback((color: string) => {
    setCustomColor(color);
    setBgSpec({ type: "color", color });
  }, []);

  // Export the current composite at the chosen format/quality/scale.
  const download = useCallback(async () => {
    if (!hasResult) return;
    const dims = dimsRef.current;
    if (!dims) return;
    try {
      const { scale } = clampExportScale(dims.w, dims.h, exportScale);
      const blob = await exportBlob(bgSpec, { format: outputFormat, quality, scale });
      triggerDownload(blob, exportFileName(fileName, outputFormat));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't export the image.");
    }
  }, [hasResult, exportScale, exportBlob, bgSpec, outputFormat, quality, fileName]);

  // Copy the composite to the clipboard as PNG (most compatible image type).
  const copy = useCallback(async (): Promise<boolean> => {
    if (!hasResult) return false;
    try {
      const blob = await exportBlob(bgSpec, { format: "png", quality: 100, scale: 1 });
      await copyBlobToClipboard(blob);
      return true;
    } catch (err) {
      setError(
        err instanceof Error && err.message === "clipboard-unsupported"
          ? "Copying images isn't supported in this browser — use Download instead."
          : "Couldn't copy the image. Try downloading it instead.",
      );
      return false;
    }
  }, [hasResult, exportBlob, bgSpec]);

  const reset = useCallback(() => {
    releaseSource();
    setOriginalUrl(null);
    setFileName("");
    setStatus("idle");
    setProgress(0);
    setError(null);
    setHasResult(false);
    setBgSpec(TRANSPARENT_BG);
    setCompareMode("off");
    setComparePos(50);
    setSubjectVersion(0);
    setDims(null);
    clearEditMasks();
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [releaseSource, clearEditMasks]);

  return {
    // status
    status,
    progress,
    error,
    busy,
    fileName,
    originalUrl,
    hasResult,
    dims,
    // upload
    dragOver,
    setDragOver,
    fileInputRef,
    loadImageFile,
    handleInputChange,
    handleDrop,
    // action
    removeBackground,
    reset,
    // preview / compare
    setPreviewCanvas,
    compareMode,
    setCompareMode,
    comparePos,
    setComparePos,
    // background
    bgSpec,
    customColor,
    setTransparent,
    setColor,
    setCustom,
    // export
    outputFormat,
    setOutputFormat,
    quality,
    setQuality,
    exportScale,
    setExportScale,
    download,
    copy,
    // manual editing (erase / restore engine + history)
    edit,
  };

}
