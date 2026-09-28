"use client";

// Compact edit toolbar shown under the preview. Three actions are real and run
// fully client-side (Select & Erase, Restore, Replace Background); the rest are
// honest "Soon" stubs — disabled, never faked — because they need models/tools
// that aren't wired up. Small buttons, not oversized cards.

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
  "inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/30 hover:text-white";

export default function EditActionsBar({
  onSelectErase,
  onRestore,
  onReplaceBackground,
}: EditActionsBarProps) {
  return (
    <div
      role="group"
      aria-label="Editing tools"
      className="p-4 rounded-2xl bg-[#0a0a0a] border border-white/10"
    >
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={onSelectErase} className={realBtn}>
          <Scissors className="w-4 h-4 text-sky-400" /> Select &amp; Erase
        </button>
        <button type="button" onClick={onRestore} className={realBtn}>
          <Paintbrush className="w-4 h-4" /> Restore
        </button>
        <button type="button" onClick={onReplaceBackground} className={realBtn}>
          <ImageIcon className="w-4 h-4" /> Replace Background
        </button>

        <span className="mx-1 hidden h-5 w-px bg-white/10 sm:inline-block" aria-hidden />

        {SOON.map(({ label, icon: Icon }) => (
          <button
            key={label}
            type="button"
            disabled
            aria-disabled
            title="Coming soon"
            className="inline-flex items-center gap-2 rounded-lg border border-white/5 px-3 py-2 text-xs font-medium text-zinc-500 opacity-70 cursor-not-allowed"
          >
            <Icon className="w-4 h-4" /> {label}
            <span className="rounded-full border border-white/10 px-1.5 py-0.5 text-[9px] uppercase tracking-wide text-zinc-500">
              Soon
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
