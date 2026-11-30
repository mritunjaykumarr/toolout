'use client';

import { Plus } from 'lucide-react';

export default function AddQuestionButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full inline-flex items-center justify-center gap-2 rounded-2xl border-[1.5px] border-dashed border-[var(--border)] bg-[var(--surface-2)] hover:bg-[var(--accent-soft)] hover:border-[var(--accent)] px-5 py-4 text-sm font-semibold text-[var(--text)] hover:text-[var(--accent)] transition-colors cursor-pointer"
    >
      <Plus className="w-4 h-4" aria-hidden="true" />
      <span>Add question</span>
    </button>
  );
}
