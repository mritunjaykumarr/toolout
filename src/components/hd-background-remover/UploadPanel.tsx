"use client";

// Step 1 — the drag/drop upload card. Ported verbatim from the original tool's
// dropzone; wiring comes from the controller.

import type { ChangeEvent, DragEvent, RefObject } from "react";
import { Upload } from "lucide-react";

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
    <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-4">
      <h2 className="text-sm font-semibold text-white flex items-center gap-2">
        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-white/10 text-[11px] text-zinc-300">
          1
        </span>
        Choose an image
      </h2>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-10 text-center cursor-pointer transition-colors ${
          dragOver
            ? "border-white/40 bg-white/[0.04]"
            : "border-white/15 hover:border-white/30 hover:bg-white/[0.02]"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={onInputChange}
          className="hidden"
        />
        <Upload className="w-6 h-6 text-zinc-400" />
        <span className="text-sm text-zinc-200 font-medium">
          {fileName || "Drop an image or click to browse"}
        </span>
        <span className="text-xs text-zinc-500">JPG, PNG, or WebP · up to 20 MB</span>
      </label>
    </div>
  );
}
