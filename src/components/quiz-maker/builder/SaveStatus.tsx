"use client";

// Honest save indicator. There is no autosave — saving is explicit — so this only reflects real
// state: "Saving…" during a save, "Unsaved changes" once the draft has been edited since load/save,
// and "Saved" otherwise. Hidden entirely for non-draft (read-only) quizzes.

import { Check, Loader2, Circle } from "lucide-react";

export type SaveState = "saved" | "dirty" | "saving";

export default function SaveStatus({ state }: { state: SaveState }) {
  if (state === "saving") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--page-muted)]">
        <Loader2 size={13} className="animate-spin" /> Saving…
      </span>
    );
  }
  if (state === "dirty") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--page-muted)]">
        <Circle size={9} className="fill-current text-amber-500" /> Unsaved changes
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--qb-success)]">
      <Check size={13} /> Saved
    </span>
  );
}
