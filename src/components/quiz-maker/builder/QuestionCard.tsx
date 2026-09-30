"use client";

// One question editor card. Header: azure number badge + "Question N", then move/duplicate/delete
// and collapse controls. Body (collapsible): prompt textarea with counter, the answer-option rows,
// an "Add option" outlined button and a compact Marks control. All mutations are delegated to
// QuizBuilder via props — no data logic lives here.

import { ChevronDown, ChevronUp, Copy, GripVertical, Plus, Trash2 } from "lucide-react";
import AnswerOptionRow from "./AnswerOptionRow";
import { FieldLabel, CharCounter } from "./primitives";
import { PROMPT_MAX } from "./constants";
import type { QuestionDraft } from "@/lib/quiz/types";

export default function QuestionCard({
  question,
  index,
  total,
  collapsed,
  onToggleCollapse,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onDelete,
  onPrompt,
  onMarks,
  onOptionLabel,
  onSelectCorrect,
  onAddOption,
  onRemoveOption,
}: {
  question: QuestionDraft;
  index: number;
  total: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onPrompt: (v: string) => void;
  onMarks: (v: number) => void;
  onOptionLabel: (optionId: string, label: string) => void;
  onSelectCorrect: (optionId: string) => void;
  onAddOption: () => void;
  onRemoveOption: (optionId: string) => void;
}) {
  const promptPreview = question.prompt.trim() || "Untitled question";

  return (
    <div className="qb-card qb-card--hover">
      {/* Header */}
      <div className="flex items-center gap-2.5 px-4 py-3 sm:px-5">
        <span className="hidden text-[var(--page-muted)] sm:inline" aria-hidden>
          <GripVertical size={16} />
        </span>
        <span className="qb-badge-num">{index + 1}</span>
        <div className="min-w-0 flex-1">
          <div className="text-[14px] font-semibold text-[var(--page-ink)]">Question {index + 1}</div>
          {collapsed && <div className="truncate text-[12px] text-[var(--page-muted)]">{promptPreview}</div>}
        </div>

        <div className="flex items-center gap-0.5">
          <button type="button" onClick={onMoveUp} disabled={index === 0} className="qb-icon-btn" aria-label="Move question up">
            <ChevronUp size={16} />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={index === total - 1}
            className="qb-icon-btn"
            aria-label="Move question down"
          >
            <ChevronDown size={16} />
          </button>
          <button type="button" onClick={onDuplicate} className="qb-icon-btn" aria-label="Duplicate question" title="Duplicate">
            <Copy size={15} />
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="qb-icon-btn qb-icon-btn--danger"
            aria-label="Delete question"
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
          <button
            type="button"
            onClick={onToggleCollapse}
            className="qb-icon-btn"
            aria-label={collapsed ? "Expand question" : "Collapse question"}
            aria-expanded={!collapsed}
          >
            {collapsed ? <ChevronDown size={17} /> : <ChevronUp size={17} />}
          </button>
        </div>
      </div>

      {/* Collapsible body */}
      <div className="qb-collapse border-t border-[var(--qb-line)]" data-collapsed={collapsed}>
        <div>
          <div className="space-y-4 px-4 py-4 sm:px-5">
            <div>
              <FieldLabel required hint={<CharCounter value={question.prompt.length} max={PROMPT_MAX} />}>
                Question prompt
              </FieldLabel>
              <textarea
                className="qb-input min-h-[68px] resize-y"
                value={question.prompt}
                onChange={(e) => onPrompt(e.target.value)}
                placeholder="Enter your question here..."
                maxLength={PROMPT_MAX}
              />
            </div>

            <div>
              <div className="mb-1.5 text-[13px] font-medium text-[var(--page-ink)]">Answer options</div>
              <div className="space-y-2">
                {question.options.map((o, oi) => (
                  <AnswerOptionRow
                    key={o.id}
                    option={o}
                    index={oi}
                    questionId={question.id}
                    canRemove={question.options.length > 2}
                    onLabel={(label) => onOptionLabel(o.id, label)}
                    onSelectCorrect={() => onSelectCorrect(o.id)}
                    onRemove={() => onRemoveOption(o.id)}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button type="button" onClick={onAddOption} className="qb-btn qb-btn--ghost qb-btn--sm">
                <Plus size={14} /> Add option
              </button>
              <label className="flex items-center gap-2 text-[12px] font-medium text-[var(--page-muted)]">
                Marks
                <input
                  type="number"
                  min={1}
                  value={question.marks}
                  onChange={(e) => onMarks(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                  className="qb-input w-16 px-2 py-1.5 text-center"
                  aria-label={`Marks for question ${index + 1}`}
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
