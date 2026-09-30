"use client";

// One answer-option row inside a QuestionCard. A native radio (accent azure) chooses the single
// correct answer — the same is_correct logic as before, just presented as a polished row. When an
// option is the correct one the row gets a subtle azure border/fill and a "Correct answer" pill
// (azure, not bright green, per the brief). Correct-answer selection stays unmissable.

import { Check, Trash2 } from "lucide-react";
import type { OptionDraft } from "@/lib/quiz/types";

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
    <div className={`qb-option ${option.is_correct ? "qb-option--correct" : ""}`}>
      <input
        type="radio"
        name={`correct-${questionId}`}
        checked={option.is_correct}
        onChange={onSelectCorrect}
        className="h-[18px] w-[18px] shrink-0 accent-[var(--brand)]"
        aria-label={`Mark option ${index + 1} as the correct answer`}
      />
      <input
        className="qb-option-input"
        value={option.label}
        onChange={(e) => onLabel(e.target.value)}
        placeholder={`Answer option ${index + 1}`}
        aria-label={`Answer option ${index + 1}`}
      />
      {option.is_correct && (
        <span className="qb-correct-pill">
          <Check size={12} /> Correct answer
        </span>
      )}
      <button
        type="button"
        onClick={onRemove}
        disabled={!canRemove}
        className="qb-icon-btn qb-icon-btn--danger"
        aria-label={`Remove option ${index + 1}`}
        title={canRemove ? "Remove option" : "A question needs at least two options"}
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
}
