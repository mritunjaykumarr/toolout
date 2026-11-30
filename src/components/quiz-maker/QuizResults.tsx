'use client';

// Creator results view: roster of submissions (participant username, score, time) plus per-question
// correct-rate analytics. Data comes from the owner-checked get_quiz_results RPC.

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BarChart3, Loader2, Users } from 'lucide-react';
import { getQuizResults } from '@/lib/quiz/client';
import {
  isRpcError,
  type QuizResults as QuizResultsData,
} from '@/lib/quiz/types';

function fmtDateTime(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function QuizResults({ quizId }: { quizId: string }) {
  const [data, setData] = useState<QuizResultsData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getQuizResults(quizId);
        if (!active) return;
        if (isRpcError(res)) {
          setError(
            res.error === 'not_found'
              ? "Quiz not found, or you don't own it."
              : res.error
          );
        } else {
          setData(res);
        }
      } catch (e) {
        if (active) {
          setError(
            e instanceof Error ? e.message : 'Could not load results.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [quizId]);

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-16 text-sm text-[var(--text-2)]">
        <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
        <span>Loading results…</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div
        className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-8 max-w-lg"
        style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
      >
        <p className="text-sm font-medium text-[var(--text)]">
          {error ?? 'Could not load results.'}
        </p>
        <Link
          href="/tools/quiz-maker"
          className="theme-link mt-4 inline-block text-sm font-semibold"
        >
          ← Back to your quizzes
        </Link>
      </div>
    );
  }

  const scored = data.submissions.filter(
    (s) => s.score !== null && s.max_score
  );
  const avgPct =
    scored.length > 0
      ? Math.round(
          (scored.reduce(
            (sum, s) => sum + s.score! / (s.max_score || 1),
            0
          ) /
            scored.length) *
            100
        )
      : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/tools/quiz-maker"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-2)] transition-colors hover:text-[var(--accent)] no-underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Your quizzes</span>
        </Link>
        <Link
          href={`/tools/quiz-maker/${quizId}/edit`}
          className="theme-link text-sm font-semibold"
        >
          Open builder →
        </Link>
      </div>

      <div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-2)] mb-2">
          <span className="w-2 h-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
          <span>Quiz Analytics · {data.quiz.status}</span>
        </div>
        <h1
          className="text-3xl sm:text-4xl font-normal text-[var(--text)] tracking-[-0.02em]"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          {data.quiz.title}
        </h1>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5"
          style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
        >
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-2)]">
            <Users className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>Responses</span>
          </span>
          <span className="mt-2 block text-3xl font-bold font-mono text-[var(--text)]">
            {data.submissions.length}
          </span>
        </div>
        <div
          className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5"
          style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
        >
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-2)]">
            <BarChart3 className="w-3.5 h-3.5 text-[var(--success)]" aria-hidden="true" />
            <span>Average score</span>
          </span>
          <span className="mt-2 block text-3xl font-bold font-mono text-[var(--text)]">
            {avgPct === null ? '—' : `${avgPct}%`}
          </span>
        </div>
        <div
          className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5"
          style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
        >
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-2)] block">
            Questions
          </span>
          <span className="mt-2 block text-3xl font-bold font-mono text-[var(--text)]">
            {data.question_stats.length}
          </span>
        </div>
      </div>

      {/* Roster */}
      <section>
        <h2
          className="mb-3 text-2xl font-normal text-[var(--text)]"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          Participants
        </h2>
        {data.submissions.length === 0 ? (
          <p className="rounded-2xl border-[1.5px] border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--text-2)]">
            No responses yet. Share the quiz link to start collecting them.
          </p>
        ) : (
          <div
            className="overflow-x-auto rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)]"
            style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
          >
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b-[1.5px] border-[var(--border)] bg-[var(--surface-2)] text-xs uppercase tracking-wider text-[var(--text-2)]">
                  <th className="px-4 py-3.5 font-semibold">Participant</th>
                  <th className="px-4 py-3.5 font-semibold">Score</th>
                  <th className="px-4 py-3.5 font-semibold">Submitted</th>
                </tr>
              </thead>
              <tbody>
                {data.submissions.map((s) => (
                  <tr
                    key={s.submission_id}
                    className="border-b border-[var(--border-soft)] last:border-0"
                  >
                    <td className="px-4 py-3.5 font-medium text-[var(--text)]">
                      {s.username ?? 'Unknown'}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-[var(--text)]">
                      {s.score ?? '—'}
                      {s.max_score ? ` / ${s.max_score}` : ''}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-2)]">
                      {fmtDateTime(s.submitted_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Per-question analytics */}
      {data.question_stats.length > 0 && (
        <section>
          <h2
            className="mb-3 text-2xl font-normal text-[var(--text)]"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            Per-question breakdown
          </h2>
          <ul className="space-y-3">
            {data.question_stats.map((q, i) => {
              const pct =
                q.answered > 0 ? Math.round((q.correct / q.answered) * 100) : 0;
              return (
                <li
                  key={q.question_id}
                  className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5"
                  style={{ boxShadow: '3px 3px 0 var(--shadow-hard)' }}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-semibold text-[var(--text)]">
                      {i + 1}. {q.prompt}
                    </span>
                    <span className="shrink-0 font-mono text-xs font-semibold text-[var(--text-2)]">
                      {q.correct}/{q.answered} correct ({pct}%)
                    </span>
                  </div>
                  <div className="mt-3 h-2.5 overflow-hidden rounded-full border border-[var(--border-soft)] bg-[var(--surface-2)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
