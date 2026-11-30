'use client';

// Creator dashboard: list the signed-in user's quizzes, create a new draft, and jump into the
// builder or results. All reads/writes go through the browser client against RLS (src/lib/quiz/
// client.ts) — a creator only ever sees their own rows.

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  Copy,
  Check,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Link2,
} from 'lucide-react';
import { listMyQuizzes, createQuiz, deleteQuiz } from '@/lib/quiz/client';
import type { QuizStatus, QuizSummary } from '@/lib/quiz/types';

const STATUS_STYLE: Record<QuizStatus, string> = {
  draft: 'bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--border-soft)]',
  published:
    'bg-[var(--success-soft)] text-[var(--success)] border-[var(--success)]/30',
  closed: 'bg-[var(--surface-2)] text-[var(--text)] border-[var(--border)]',
};

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function QuizDashboard() {
  const router = useRouter();
  const [quizzes, setQuizzes] = useState<QuizSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const rows = await listMyQuizzes();
        if (!active) return;
        setQuizzes(rows);
        setError(null);
      } catch (e) {
        if (!active) return;
        setError(
          e instanceof Error ? e.message : 'Could not load your quizzes.'
        );
        setQuizzes([]);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async () => {
    setCreating(true);
    try {
      const quiz = await createQuiz();
      router.push(`/tools/quiz-maker/${quiz.id}/edit`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create a quiz.');
      setCreating(false);
    }
  };

  const handleCopy = async (slug: string, id: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/q/${slug}`);
      setCopiedId(id);
      setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 1800);
    } catch {
      /* clipboard blocked — no-op */
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (
      !window.confirm(
        `Delete "${title}"? This removes the quiz and every response. This cannot be undone.`
      )
    ) {
      return;
    }
    setDeletingId(id);
    try {
      await deleteQuiz(id);
      setQuizzes((qs) => (qs ? qs.filter((q) => q.id !== id) : qs));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not delete the quiz.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      aria-label="Your quizzes"
      className="rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7"
      style={{ boxShadow: '6px 6px 0 var(--shadow-hard)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-5 border-b border-[var(--border-soft)]">
        <div>
          <h2
            className="text-2xl font-normal text-[var(--text)]"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            Your quizzes
          </h2>
          <p className="text-sm text-[var(--text-2)] mt-0.5">
            Create, edit, publish, and track participant responses.
          </p>
        </div>
        <button
          type="button"
          onClick={handleCreate}
          disabled={creating}
          className="editorial-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50 cursor-pointer"
        >
          {creating ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="w-4 h-4" aria-hidden="true" />
          )}
          <span>New quiz</span>
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-5 rounded-xl border-[1.5px] border-[var(--danger)] bg-[var(--danger-soft)] px-4 py-3 text-sm font-medium text-[var(--danger)]"
        >
          {error}
        </p>
      )}

      {quizzes === null ? (
        <div className="flex items-center gap-2 py-8 text-sm text-[var(--text-2)]">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
          <span>Loading your quizzes…</span>
        </div>
      ) : quizzes.length === 0 ? (
        <div className="rounded-2xl border-[1.5px] border-dashed border-[var(--border)] bg-[var(--surface-2)] p-10 text-center">
          <div
            className="w-12 h-12 mx-auto rounded-xl bg-[var(--art-sand)] border-[1.5px] border-[var(--border)] text-[var(--text)] flex items-center justify-center mb-3"
            style={{ boxShadow: '2px 2px 0 var(--shadow-hard)' }}
          >
            <Link2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-base font-semibold text-[var(--text)]">
            No quizzes yet
          </p>
          <p className="mt-1 text-sm text-[var(--text-2)]">
            Create your first quiz, add multiple-choice questions, then share the link.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {quizzes.map((q) => (
            <li
              key={q.id}
              className="flex flex-col rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--input)] p-4 sm:p-5"
              style={{ boxShadow: '3px 3px 0 var(--shadow-hard)' }}
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-semibold text-[var(--text)] line-clamp-2">
                  {q.title}
                </h3>
                <span
                  className={`shrink-0 rounded-md border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                    STATUS_STYLE[q.status]
                  }`}
                >
                  {q.status}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[var(--text-2)]">
                {q.responseCount}{' '}
                {q.responseCount === 1 ? 'response' : 'responses'} · Updated{' '}
                {fmtDate(q.updated_at)}
              </p>

              <div className="mt-4 pt-3 border-t border-[var(--border-soft)] flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => router.push(`/tools/quiz-maker/${q.id}/edit`)}
                  className="editorial-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{q.status === 'draft' ? 'Edit' : 'Open'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    router.push(`/tools/quiz-maker/${q.id}/results`)
                  }
                  className="editorial-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Results</span>
                </button>
                {q.slug && q.status !== 'draft' && (
                  <button
                    type="button"
                    onClick={() => handleCopy(q.slug!, q.id)}
                    className="editorial-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    {copiedId === q.id ? (
                      <Check
                        className="w-3.5 h-3.5 text-[var(--success)]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedId === q.id ? 'Copied' : 'Copy link'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(q.id, q.title)}
                  disabled={deletingId === q.id}
                  aria-label={`Delete ${q.title}`}
                  className="ml-auto inline-flex items-center justify-center rounded-xl p-2 text-xs font-medium text-[var(--text-2)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {deletingId === q.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
