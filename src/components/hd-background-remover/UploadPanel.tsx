"use client";

import type { ChangeEvent, DragEvent, RefObject } from "react";
import { Upload } from "lucide-react";
import { StepHeader } from "@/components/tool-shell";

interface UploadPanelProps {
  fileName: string;
  dragOver: boolean;
  setDragOver: (v: boolean) => void;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onDrop: (e: DragEvent) => void;
}

export default function UploadPanel({
  fileName,
  dragOver,
  setDragOver,
  fileInputRef,
  onInputChange,
  onDrop,
}: UploadPanelProps) {
  return (
    <div
      className="p-5 sm:p-6 rounded-[18px] bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-4"
      style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
    >
      <StepHeader step={1} title="Choose an image" subtitle="Up to 20 MB" />
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`flex flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed px-4 py-9 text-center cursor-pointer transition-colors ${
          dragOver
            ? "border-[var(--accent)] bg-[var(--accent-soft)]"
            : "border-[var(--border-soft)] bg-[var(--surface-2)] hover:border-[var(--border)] hover:bg-[var(--surface)]"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={onInputChange}
          className="hidden"
        />
        <div
          className="w-12 h-12 rounded-2xl bg-[var(--art-marigold)] border-[1.5px] border-[var(--border)] flex items-center justify-center text-[var(--text)]"
          style={{ boxShadow: "3px 3px 0 var(--shadow-hard)" }}
        >
          <Upload className="w-5 h-5" aria-hidden="true" />
        </div>
        <span className="text-sm text-[var(--text)] font-semibold break-all max-w-full">
          {fileName || "Drop an image or click to browse"}
        </span>
        <span className="text-xs text-[var(--text-3)] font-mono">
          JPG, PNG, or WebP · up to 20 MB
        </span>
      </label>
    </div>
  );
}
