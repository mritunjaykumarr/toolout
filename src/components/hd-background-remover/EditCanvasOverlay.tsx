"use client";

// The pointer surface for the erase/restore brush. It sits exactly over the
// preview canvas (the frame preserves the image aspect ratio, so there is no
// letterboxing to correct for) and converts each pointer sample to image-space
// coordinates + an image-space radius before handing it to the edit engine. It
// also draws a live brush-size cursor. It never touches pixels itself.

import { useCallback, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { displayToImage } from "@/utils/hd-background-remover/geometry";
import type { EditTool } from "@/utils/hd-background-remover/types";

interface EditCanvasOverlayProps {
  imgW: number;
  imgH: number;
  brushSize: number; // display-px diameter
  editTool: EditTool;
  onStrokeBegin: (x: number, y: number, radius: number) => void;
  onStrokeMove: (x: number, y: number, radius: number) => void;
  onStrokeEnd: () => void;
}

export default function EditCanvasOverlay({
  imgW,
  imgH,
  brushSize,
  editTool,
  onStrokeBegin,
  onStrokeMove,
  onStrokeEnd,
}: EditCanvasOverlayProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const drawingRef = useRef(false);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);

  // Map client coords → image-space point + image-space brush radius.
  const toImage = useCallback(
    (clientX: number, clientY: number) => {
      const rect = wrapRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0) return null;
      const { x, y, scale } = displayToImage(clientX, clientY, rect, imgW, imgH);
      return { x, y, radius: (brushSize / 2) * scale };
    },
    [imgW, imgH, brushSize],
  );

  const handleDown = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      const p = toImage(e.clientX, e.clientY);
      if (!p) return;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      drawingRef.current = true;
      onStrokeBegin(p.x, p.y, p.radius);
    },
    [toImage, onStrokeBegin],
  );

  const handleMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      const rect = wrapRef.current?.getBoundingClientRect();
      if (rect) setCursor({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      if (!drawingRef.current) return;
      const p = toImage(e.clientX, e.clientY);
      if (p) onStrokeMove(p.x, p.y, p.radius);
    },
    [toImage, onStrokeMove],
  );

  const endStroke = useCallback(() => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    onStrokeEnd();
  }, [onStrokeEnd]);

  const restoring = editTool === "restore";

  return (
    <div
      ref={wrapRef}
      className="absolute inset-0 z-20 touch-none cursor-none"
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={endStroke}
      onPointerCancel={endStroke}
      onPointerLeave={() => setCursor(null)}
    >
      {cursor && (
        <span
          aria-hidden
          className={`pointer-events-none absolute rounded-full border-2 shadow-[0_0_0_1px_rgba(0,0,0,0.5)] ${
            restoring
              ? "border-sky-400 bg-sky-400/15"
              : "border-white bg-white/15"
          }`}
          style={{
            width: brushSize,
            height: brushSize,
            left: cursor.x,
            top: cursor.y,
            transform: "translate(-50%, -50%)",
          }}
        />
      )}
    </div>
  );
}
