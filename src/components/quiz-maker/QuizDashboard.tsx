"use client";

// Creator dashboard: list the signed-in user's quizzes, create a new draft, and jump into the
// builder or results. All reads/writes go through the browser client against RLS (src/lib/quiz/
// client.ts) — a creator only ever sees their own rows.

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Copy,
  Check,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Link2,
} from "lucide-react";
import { listMyQuizzes, createQuiz, deleteQuiz } from "@/lib/quiz/client";
import type { QuizStatus, QuizSummary } from "@/lib/quiz/types";

const STATUS_STYLE: Record<QuizStatus, string> = {
  draft: "bg-[var(--page-bg)] text-[var(--page-muted)] border-[var(--page-line)]",
  published: "bg-[color-mix(in_srgb,var(--brand)_14%,transparent)] text-[var(--brand)] border-[color-mix(in_srgb,var(--brand)_35%,transparent)]",
  closed: "bg-[var(--page-bg)] text-[var(--page-ink)] border-[var(--page-line)]",
};

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function QuizDashboard() {
  const router = useRouter();
  const [quizzes, setQuizzes] = useState<QuizSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Fetch on mount. Inline async IIFE (not a memoized `load`) so setState only ever runs inside the
  // nested closure after the await — matches the pattern in QuizResults/QuizAttempt and keeps the
  // react-hooks/set-state-in-effect rule happy.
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
        setError(e instanceof Error ? e.message : "Could not load your quizzes.");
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
      setError(e instanceof Error ? e.message : "Could not create a quiz.");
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
    if (!window.confirm(`Delete "${title}"? This removes the quiz and every response. This cannot be undone.`)) return;
    setDeletingId(id);
    try {
      await deleteQuiz(id);
      setQuizzes((qs) => (qs ? qs.filter((q) => q.id !== id) : qs));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete the quiz.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="mt-2">
      <div className="flex items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="text-xl font-semibold text-[var(--page-ink)]">Your quizzes</h2>
          <p className="text-sm text-[var(--page-muted)]">Create, edit, and track responses.</p>
        </div>
        <button
          type="button"
          onClick={handleCreate}
          disabled={creating}
          className="primary-action inline-flex items-center gap-2 disabled:opacity-60"
        >
          {creating ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
          New quiz
        </button>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-500">
          {error}
        </p>
      )}

      {quizzes === null ? (
        <div className="flex items-center gap-2 text-sm text-[var(--page-muted)]">
          <Loader2 size={16} className="animate-spin" /> Loading your quizzes…
        </div>
      ) : quizzes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--page-line)] bg-[var(--page-card)] p-10 text-center">
          <Link2 size={22} className="mx-auto mb-3 text-[var(--page-muted)]" />
          <p className="text-[var(--page-ink)] font-medium">No quizzes yet</p>
          <p className="mt-1 text-sm text-[var(--page-muted)]">
            Create your first quiz, add multiple-choice questions, then share the link.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {quizzes.map((q) => (
            <li
              key={q.id}
              className="flex flex-col rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold text-[var(--page-ink)] line-clamp-2">{q.title}</h3>
                <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${STATUS_STYLE[q.status]}`}>
                  {q.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--page-muted)]">
                {q.responseCount} {q.responseCount === 1 ? "response" : "responses"} · Updated {fmtDate(q.updated_at)}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {q.status === "draft" ? (
                  <button
                    type="button"
                    onClick={() => router.push(`/tools/quiz-maker/${q.id}/edit`)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--page-line)] px-3 py-1.5 text-xs font-medium text-[var(--page-ink)] transition-colors hover:border-[var(--brand)]"
                  >
                    <Pencil size={13} /> Edit
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => router.push(`/tools/quiz-maker/${q.id}/edit`)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--page-line)] px-3 py-1.5 text-xs font-medium text-[var(--page-ink)] transition-colors hover:border-[var(--brand)]"
                  >
                    <Pencil size={13} /> Open
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => router.push(`/tools/quiz-maker/${q.id}/results`)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--page-line)] px-3 py-1.5 text-xs font-medium text-[var(--page-ink)] transition-colors hover:border-[var(--brand)]"
                >
                  <BarChart3 size={13} /> Results
                </button>
                {q.slug && q.status !== "draft" && (
                  <button
                    type="button"
                    onClick={() => handleCopy(q.slug!, q.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--page-line)] px-3 py-1.5 text-xs font-medium text-[var(--page-ink)] transition-colors hover:border-[var(--brand)]"
                  >
                    {copiedId === q.id ? <Check size={13} className="text-[var(--brand)]" /> : <Copy size={13} />}
                    {copiedId === q.id ? "Copied" : "Copy link"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(q.id, q.title)}
                  disabled={deletingId === q.id}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--page-muted)] transition-colors hover:text-red-500 disabled:opacity-50"
                  aria-label={`Delete ${q.title}`}
                >
                  {deletingId === q.id ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
