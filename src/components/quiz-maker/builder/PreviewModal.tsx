'use client';

import { useState } from 'react';
import { Clock, ListChecks, Play } from 'lucide-react';
import { Modal } from './primitives';
import type { QuestionDraft } from '@/lib/quiz/types';

export default function PreviewModal({
  open,
  onClose,
  title,
  description,
  questions,
  timeLimitMin,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  questions: QuestionDraft[];
  timeLimitMin: string;
}) {
  const [started, setStarted] = useState(false);
  const [picks, setPicks] = useState<Record<string, string>>({});

  const totalMarks = questions.reduce(
    (acc, q) => acc + (Number.isFinite(q.marks) ? q.marks : 0),
    0
  );
  const limit =
    timeLimitMin.trim() && Number(timeLimitMin) > 0
      ? Number(timeLimitMin)
      : null;

  const close = () => {
    onClose();
    setStarted(false);
    setPicks({});
  };

  return (
    <Modal open={open} onClose={close} title="Preview" wide>
      <div className="mb-4 rounded-xl border border-[var(--border-soft)] bg-[var(--accent-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--accent)]">
        Preview only — nothing is submitted and this doesn&apos;t use up an attempt.
      </div>

      {!started ? (
        <div className="text-center py-2">
          <h3
            className="text-2xl font-normal text-[var(--text)]"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            {title.trim() || 'Untitled quiz'}
          </h3>
          {description.trim() && (
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--text-2)]">
              {description}
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-[var(--text-2)]">
            <span className="inline-flex items-center gap-1.5">
              <ListChecks className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <span>
                {questions.length}{' '}
                {questions.length === 1 ? 'question' : 'questions'}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <span>{limit ? `${limit} min` : 'Untimed'}</span>
            </span>
            <span>
              {totalMarks} {totalMarks === 1 ? 'mark' : 'marks'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setStarted(true)}
            disabled={questions.length === 0}
            className="editorial-btn-primary mx-auto mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-40 cursor-pointer"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            <span>Start quiz</span>
          </button>
          {questions.length === 0 && (
            <p className="mt-3 text-xs text-[var(--text-3)]">
              Add a question to preview the flow.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q, i) => (
            <div
              key={q.id}
              className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-4"
            >
              <div className="flex items-baseline justify-between gap-3">
                <h4 className="text-sm font-semibold text-[var(--text)]">
                  {i + 1}. {q.prompt.trim() || 'Untitled question'}
                </h4>
                <span className="shrink-0 font-mono text-xs text-[var(--text-2)]">
                  {q.marks} {q.marks === 1 ? 'mark' : 'marks'}
                </span>
              </div>
              <div className="mt-3 space-y-2">
                {q.options.map((o) => {
                  const selected = picks[q.id] === o.id;
                  return (
                    <label
                      key={o.id}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-xl border-[1.5px] px-3 py-2 text-sm transition-colors ${
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)] font-medium'
                          : 'border-[var(--border-soft)] bg-[var(--input)] text-[var(--text)] hover:border-[var(--border)]'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`preview-${q.id}`}
                        checked={selected}
                        onChange={() =>
                          setPicks((p) => ({ ...p, [q.id]: o.id }))
                        }
                        className="h-4 w-4 accent-[var(--accent)]"
                      />
                      <span>{o.label.trim() || 'Empty option'}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setStarted(false)}
            className="editorial-btn-secondary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
          >
            ← Back to intro
          </button>
        </div>
      )}
    </Modal>
  );
}
