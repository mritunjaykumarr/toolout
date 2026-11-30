'use client';

import { Loader2, Send } from 'lucide-react';
import { Modal } from './primitives';
import type { QuestionDraft } from '@/lib/quiz/types';

export default function PublishQuizModal({
  open,
  publishing,
  questions,
  timeLimitMin,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  publishing: boolean;
  questions: QuestionDraft[];
  timeLimitMin: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const totalMarks = questions.reduce(
    (acc, q) => acc + (Number.isFinite(q.marks) ? q.marks : 0),
    0
  );
  const limit =
    timeLimitMin.trim() && Number(timeLimitMin) > 0
      ? Number(timeLimitMin)
      : null;

  const rows = [
    { label: 'Questions', value: String(questions.length) },
    { label: 'Total marks', value: String(totalMarks) },
    { label: 'Time limit', value: limit ? `${limit} min` : 'Untimed' },
  ];

  return (
    <Modal
      open={open}
      onClose={onCancel}
      title="Publish quiz?"
      footer={
        <>
          <button
            type="button"
            onClick={onCancel}
            className="editorial-btn-secondary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            disabled={publishing}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="editorial-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
            disabled={publishing}
          >
            {publishing ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="w-4 h-4" aria-hidden="true" />
            )}
            <span>Publish quiz</span>
          </button>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-[var(--text-2)]">
        Once published, anyone with the link can attempt this quiz. Questions are locked afterwards to protect responses — you can still close the quiz or view results.
      </p>
      <dl className="mt-4 divide-y divide-[var(--border-soft)] rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)]">
        {rows.map((r) => (
          <div
            key={r.label}
            className="flex items-center justify-between px-4 py-2.5"
          >
            <dt className="text-xs font-medium text-[var(--text-2)]">
              {r.label}
            </dt>
            <dd className="text-sm font-mono font-bold text-[var(--text)]">
              {r.value}
            </dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}
