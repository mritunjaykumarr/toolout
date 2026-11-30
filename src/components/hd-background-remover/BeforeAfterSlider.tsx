"use client";

import { useCallback, useRef } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

interface BeforeAfterSliderProps {
  originalUrl: string;
  pos: number;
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
    [onChange]
  );

  const handlePointerDown = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      setFromClientX(e.clientX);
    },
    [setFromClientX]
  );

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.buttons === 0) return;
      setFromClientX(e.clientX);
    },
    [setFromClientX]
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
    [pos, onChange]
  );

  return (
    <div
      ref={wrapRef}
      className="absolute inset-0 z-10 touch-none select-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={originalUrl}
        alt="Original, before background removal"
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-contain"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      />

      {/* Corner labels */}
      <span className="pointer-events-none absolute top-2.5 left-2.5 rounded-md bg-[var(--surface)] border border-[var(--border)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text)]">
        Before
      </span>
      <span className="pointer-events-none absolute top-2.5 right-2.5 rounded-md bg-[var(--surface)] border border-[var(--border)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text)]">
        After
      </span>

      {/* Divider line */}
      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-[var(--accent)]"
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
        className="absolute top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border-[1.5px] border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
        style={{ left: `${pos}%`, boxShadow: "2px 2px 0 var(--shadow-hard)" }}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 6 4 12l5 6M15 6l5 6-5 6"
          />
        </svg>
      </div>
    </div>
  );
}
