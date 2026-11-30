'use client';

import { ListChecks, Clock, Award } from 'lucide-react';
import { Card } from './primitives';
import type { QuestionDraft } from '@/lib/quiz/types';

function estimateMinutes(questions: QuestionDraft[]): number {
  const seconds = questions.reduce(
    (acc, q) => acc + 30 + q.options.length * 15,
    0
  );
  return Math.max(1, Math.round(seconds / 60));
}

export default function QuizOverviewCard({
  questions,
  timeLimitMin,
}: {
  questions: QuestionDraft[];
  timeLimitMin: string;
}) {
  const totalMarks = questions.reduce(
    (acc, q) => acc + (Number.isFinite(q.marks) ? q.marks : 0),
    0
  );
  const limit =
    timeLimitMin.trim() && Number(timeLimitMin) > 0
      ? Number(timeLimitMin)
      : null;
  const time = limit ? `${limit} min` : `~ ${estimateMinutes(questions)} min`;

  const tiles = [
    {
      icon: <ListChecks className="w-4 h-4" aria-hidden="true" />,
      value: String(questions.length),
      label: 'Questions',
    },
    {
      icon: <Clock className="w-4 h-4" aria-hidden="true" />,
      value: time,
      label: limit ? 'Time limit' : 'Est. time',
    },
    {
      icon: <Award className="w-4 h-4" aria-hidden="true" />,
      value: String(totalMarks),
      label: 'Total marks',
    },
  ];

  return (
    <Card title="Quiz overview" subtitle="A quick summary of your quiz.">
      <div className="grid grid-cols-3 gap-2.5">
        {tiles.map((t) => (
          <div
            key={t.label}
            className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3 text-left"
          >
            <span className="grid w-7 h-7 place-items-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] mb-2">
              {t.icon}
            </span>
            <div className="text-lg font-bold font-mono text-[var(--text)] leading-tight">
              {t.value}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-[var(--text-2)]">
              {t.label}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
