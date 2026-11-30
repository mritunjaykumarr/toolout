'use client';

import { Check, Loader2, Circle } from 'lucide-react';

export type SaveState = 'saved' | 'dirty' | 'saving';

export default function SaveStatus({ state }: { state: SaveState }) {
  if (state === 'saving') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-2)]">
        <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--accent)]" aria-hidden="true" />
        <span>Saving…</span>
      </span>
    );
  }
  if (state === 'dirty') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--warning)]">
        <Circle className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
        <span>Unsaved changes</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--success)]">
      <Check className="w-3.5 h-3.5" aria-hidden="true" />
      <span>Saved</span>
    </span>
  );
}
