'use client';

import { Check } from 'lucide-react';
import type { QuestionDraft } from '@/lib/quiz/types';

export default function ReadOnlyQuestions({
  questions,
}: {
  questions: QuestionDraft[];
}) {
  return (
    <div className="space-y-4">
      {questions.map((q, i) => (
        <div
          key={q.id}
          className="rounded-[18px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5"
          style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
        >
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-sm font-semibold text-[var(--text)]">
              <span className="font-mono text-[var(--text-3)] mr-1.5">
                {i + 1}.
              </span>
              {q.prompt}
            </h3>
            <span className="shrink-0 font-mono text-xs text-[var(--text-2)]">
              {q.marks} {q.marks === 1 ? 'mark' : 'marks'}
            </span>
          </div>
          <ul className="mt-3 space-y-1.5">
            {q.options.map((o) => (
              <li
                key={o.id}
                className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm ${
                  o.is_correct
                    ? 'font-semibold text-[var(--success)] bg-[var(--success-soft)]'
                    : 'text-[var(--text-2)]'
                }`}
              >
                {o.is_correct ? (
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <span className="inline-block w-4 h-4 shrink-0" />
                )}
                <span>{o.label}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
