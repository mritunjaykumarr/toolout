'use client';

import { Check, Trash2 } from 'lucide-react';
import type { OptionDraft } from '@/lib/quiz/types';
import { QB_ICON_BTN_DANGER_CLASS } from './primitives';

export default function AnswerOptionRow({
  option,
  index,
  questionId,
  canRemove,
  onLabel,
  onSelectCorrect,
  onRemove,
}: {
  option: OptionDraft;
  index: number;
  questionId: string;
  canRemove: boolean;
  onLabel: (label: string) => void;
  onSelectCorrect: () => void;
  onRemove: () => void;
}) {
  return (
    <div
      className={`flex items-center gap-2.5 rounded-xl border-[1.5px] px-3 py-2 transition-colors ${
        option.is_correct
          ? 'border-[var(--success)] bg-[var(--success-soft)]'
          : 'border-[var(--border-soft)] bg-[var(--input)] hover:border-[var(--border)]'
      }`}
    >
      <input
        type="radio"
        name={`correct-${questionId}`}
        checked={option.is_correct}
        onChange={onSelectCorrect}
        className="h-[18px] w-[18px] shrink-0 accent-[var(--accent)] cursor-pointer"
        aria-label={`Mark option ${index + 1} as the correct answer`}
      />
      <input
        className="flex-1 min-w-0 border-0 bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--text-3)] focus:outline-none"
        value={option.label}
        onChange={(e) => onLabel(e.target.value)}
        placeholder={`Answer option ${index + 1}`}
        aria-label={`Answer option ${index + 1}`}
      />
      {option.is_correct && (
        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--success)]/30 bg-[var(--surface)] px-2.5 py-0.5 text-xs font-semibold text-[var(--success)] whitespace-nowrap">
          <Check className="w-3 h-3" aria-hidden="true" />
          <span>Correct</span>
        </span>
      )}
      <button
        type="button"
        onClick={onRemove}
        disabled={!canRemove}
        className={QB_ICON_BTN_DANGER_CLASS}
        aria-label={`Remove option ${index + 1}`}
        title={
          canRemove
            ? 'Remove option'
            : 'A question needs at least two options'
        }
      >
        <Trash2 className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
