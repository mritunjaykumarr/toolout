"use client";

// Draggable before/after divider, overlaid on the result canvas. The canvas
// (the "after") is the base layer; this paints the original image clipped to
// the left of the handle and exposes a keyboard-accessible slider. Pure UI —
// it never touches pixels, only the reveal position.

import { useCallback, useRef } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

interface BeforeAfterSliderProps {
  originalUrl: string;
  pos: number; // 0..100, how much of the "before" image is revealed from the left
  onChange: (pos: number) => void;
}

export default function BeforeAfterSlider({
  originalUrl,
  pos,
  onChange,
}: BeforeAfterSliderProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const setFromClientX = useCallback(
    (clientX: number) => {
      const rect = wrapRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0) return;
      const raw = ((clientX - rect.left) / rect.width) * 100;
      onChange(Math.max(0, Math.min(100, Math.round(raw))));
    },
    [onChange],
  );

  const handlePointerDown = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      setFromClientX(e.clientX);
    },
    [setFromClientX],
  );

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.buttons === 0) return; // only while dragging
      setFromClientX(e.clientX);
    },
    [setFromClientX],
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      let next = pos;
      switch (e.key) {
        case "ArrowLeft":
        case "ArrowDown":
          next = pos - 1;
          break;
        case "ArrowRight":
        case "ArrowUp":
          next = pos + 1;
          break;
        case "PageDown":
          next = pos - 10;
          break;
        case "PageUp":
          next = pos + 10;
          break;
        case "Home":
          next = 0;
          break;
        case "End":
          next = 100;
          break;
        default:
          return;
      }
      e.preventDefault();
      onChange(Math.max(0, Math.min(100, next)));
    },
    [pos, onChange],
  );

  return (
    <div
      ref={wrapRef}
      className="absolute inset-0 z-10 touch-none select-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
    >
      {/* "Before" image, clipped to the left of the handle. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={originalUrl}
        alt="Original, before background removal"
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-contain"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      />

      {/* Corner labels */}
      <span className="pointer-events-none absolute top-2 left-2 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur">
        Before
      </span>
      <span className="pointer-events-none absolute top-2 right-2 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur">
        After
      </span>

      {/* Divider line */}
      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/80"
        style={{ left: `${pos}%`, transform: "translateX(-50%)" }}
      />

      {/* Draggable / focusable handle */}
      <div
        role="slider"
        tabIndex={0}
        aria-label="Before and after comparison"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pos}
        aria-valuetext={`${pos}% revealing the original image`}
        onKeyDown={handleKeyDown}
        className="absolute top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border border-white/40 bg-white/15 text-white backdrop-blur transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        style={{ left: `${pos}%` }}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 6 4 12l5 6M15 6l5 6-5 6" />
        </svg>
      </div>
    </div>
  );
}
