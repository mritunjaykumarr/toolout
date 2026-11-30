"use client";

import {
  Scissors,
  Paintbrush,
  Image as ImageIcon,
  Layers,
  Sparkles,
  Crop,
} from "lucide-react";
import type { ComponentType } from "react";

interface EditActionsBarProps {
  onSelectErase: () => void;
  onRestore: () => void;
  onReplaceBackground: () => void;
}

type IconType = ComponentType<{ className?: string }>;

const SOON: { label: string; icon: IconType }[] = [
  { label: "Add Shadow", icon: Layers },
  { label: "Enhance", icon: Sparkles },
  { label: "Crop", icon: Crop },
];

const realBtn =
  "editorial-btn-secondary inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer";

export default function EditActionsBar({
  onSelectErase,
  onRestore,
  onReplaceBackground,
}: EditActionsBarProps) {
  return (
    <div
      role="group"
      aria-label="Editing tools"
      className="p-4 rounded-[18px] bg-[var(--surface)] border-[1.5px] border-[var(--border)]"
      style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <button type="button" onClick={onSelectErase} className={realBtn}>
          <Scissors
            className="w-4 h-4 text-[var(--accent)]"
            aria-hidden="true"
          />
          <span>Select &amp; Erase</span>
        </button>
        <button type="button" onClick={onRestore} className={realBtn}>
          <Paintbrush className="w-4 h-4" aria-hidden="true" />
          <span>Restore</span>
        </button>
        <button
          type="button"
          onClick={onReplaceBackground}
          className={realBtn}
        >
          <ImageIcon className="w-4 h-4" aria-hidden="true" />
          <span>Replace Background</span>
        </button>

        <span
          className="mx-1 hidden h-5 w-px bg-[var(--border-soft)] sm:inline-block"
          aria-hidden
        />

        {SOON.map(({ label, icon: Icon }) => (
          <button
            key={label}
            type="button"
            disabled
            aria-disabled
            title="Coming soon"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] px-3 py-2 text-xs font-medium text-[var(--text-3)] opacity-75 cursor-not-allowed"
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
            <span>{label}</span>
            <span className="rounded-full border border-[var(--border-soft)] bg-[var(--surface)] px-2 py-0.5 text-xs uppercase tracking-wide text-[var(--text-3)] font-mono">
              Soon
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
