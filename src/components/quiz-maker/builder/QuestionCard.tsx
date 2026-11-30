'use client';

import {
  ChevronDown,
  ChevronUp,
  Copy,
  GripVertical,
  Plus,
  Trash2,
} from 'lucide-react';
import AnswerOptionRow from './AnswerOptionRow';
import {
  FieldLabel,
  CharCounter,
  QB_INPUT_CLASS,
  QB_ICON_BTN_CLASS,
  QB_ICON_BTN_DANGER_CLASS,
} from './primitives';
import { PROMPT_MAX } from './constants';
import type { QuestionDraft } from '@/lib/quiz/types';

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
  const promptPreview = question.prompt.trim() || 'Untitled question';

  return (
    <div
      className="rounded-[18px] border-[1.5px] border-[var(--border)] bg-[var(--surface)]"
      style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
    >
      {/* Header */}
      <div className="flex items-center gap-2.5 px-4 py-3 sm:px-5">
        <span className="hidden text-[var(--text-3)] sm:inline" aria-hidden="true">
          <GripVertical className="w-4 h-4" />
        </span>
        <span
          className="grid w-8 h-8 place-items-center rounded-xl border-[1.5px] border-[var(--border)] bg-[var(--art-sand)] font-mono text-xs font-bold text-[var(--text)] shrink-0"
          style={{ boxShadow: '2px 2px 0 var(--shadow-hard)' }}
        >
          {index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-[var(--text)]">
            Question {index + 1}
          </div>
          {collapsed && (
            <div className="truncate text-xs text-[var(--text-2)]">
              {promptPreview}
            </div>
          )}
        </div>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={index === 0}
            className={QB_ICON_BTN_CLASS}
            aria-label="Move question up"
          >
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={index === total - 1}
            className={QB_ICON_BTN_CLASS}
            aria-label="Move question down"
          >
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onDuplicate}
            className={QB_ICON_BTN_CLASS}
            aria-label="Duplicate question"
            title="Duplicate"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            className={QB_ICON_BTN_DANGER_CLASS}
            aria-label="Delete question"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleCollapse}
            className={QB_ICON_BTN_CLASS}
            aria-label={collapsed ? 'Expand question' : 'Collapse question'}
            aria-expanded={!collapsed}
          >
            {collapsed ? (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible body */}
      <div
        className={`grid transition-[grid-template-rows] duration-200 border-t border-[var(--border-soft)] ${
          collapsed ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'
        }`}
      >
        <div className="overflow-hidden min-h-0">
          <div className="space-y-4 px-4 py-4 sm:px-5">
            <div>
              <FieldLabel
                required
                hint={
                  <CharCounter
                    value={question.prompt.length}
                    max={PROMPT_MAX}
                  />
                }
              >
                Question prompt
              </FieldLabel>
              <textarea
                className={`${QB_INPUT_CLASS} min-h-[72px] resize-y`}
                value={question.prompt}
                onChange={(e) => onPrompt(e.target.value)}
                placeholder="Enter your question here..."
                maxLength={PROMPT_MAX}
              />
            </div>

            <div>
              <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-2)]">
                Answer options
              </div>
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

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={onAddOption}
                className="editorial-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add option</span>
              </button>
              <label className="flex items-center gap-2 text-xs font-semibold text-[var(--text-2)]">
                <span>Marks</span>
                <input
                  type="number"
                  min={1}
                  value={question.marks}
                  onChange={(e) =>
                    onMarks(
                      Math.max(1, Math.floor(Number(e.target.value) || 1))
                    )
                  }
                  className={`${QB_INPUT_CLASS} !w-20 px-2.5 py-1.5 text-center font-mono`}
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
