"use client";

// Creator results view: roster of submissions (participant username, score, time) plus per-question
// correct-rate analytics. Data comes from the owner-checked get_quiz_results RPC — is_correct is
// never exposed; the RPC returns only aggregate counts and each participant's own score. See §13.

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BarChart3, Loader2, Users } from "lucide-react";
import { getQuizResults } from "@/lib/quiz/client";
import { isRpcError, type QuizResults as QuizResultsData } from "@/lib/quiz/types";

function fmtDateTime(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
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
          setError(res.error === "not_found" ? "Quiz not found, or you don't own it." : res.error);
        } else {
          setData(res);
        }
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Could not load results.");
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
      <div className="flex items-center gap-2 py-16 text-sm text-[var(--page-muted)]">
        <Loader2 size={16} className="animate-spin" /> Loading results…
      </div>
    );
  }
  if (error || !data) {
    return (
      <div className="py-16">
        <p className="text-[var(--page-ink)]">{error ?? "Could not load results."}</p>
        <Link href="/tools/quiz-maker" className="mt-3 inline-block text-sm text-[var(--brand)]">
          ← Back to your quizzes
        </Link>
      </div>
    );
  }

  const scored = data.submissions.filter((s) => s.score !== null && s.max_score);
  const avgPct =
    scored.length > 0
      ? Math.round(
          (scored.reduce((sum, s) => sum + (s.score! / (s.max_score || 1)), 0) / scored.length) * 100,
        )
      : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/tools/quiz-maker"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--page-muted)] transition-colors hover:text-[var(--page-ink)]"
        >
          <ArrowLeft size={15} /> Your quizzes
        </Link>
        <Link href={`/tools/quiz-maker/${quizId}/edit`} className="text-sm font-medium text-[var(--brand)]">
          Open builder →
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-[var(--page-ink)]">{data.quiz.title}</h1>
        <p className="mt-1 text-sm capitalize text-[var(--page-muted)]">{data.quiz.status}</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)] p-4">
          <span className="flex items-center gap-1.5 text-xs text-[var(--page-muted)]"><Users size={13} /> Responses</span>
          <span className="mt-1 block text-2xl font-semibold text-[var(--page-ink)]">{data.submissions.length}</span>
        </div>
        <div className="rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)] p-4">
          <span className="flex items-center gap-1.5 text-xs text-[var(--page-muted)]"><BarChart3 size={13} /> Average score</span>
          <span className="mt-1 block text-2xl font-semibold text-[var(--page-ink)]">{avgPct === null ? "—" : `${avgPct}%`}</span>
        </div>
        <div className="rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)] p-4">
          <span className="text-xs text-[var(--page-muted)]">Questions</span>
          <span className="mt-1 block text-2xl font-semibold text-[var(--page-ink)]">{data.question_stats.length}</span>
        </div>
      </div>

      {/* Roster */}
      <section>
        <h2 className="mb-3 text-lg font-semibold text-[var(--page-ink)]">Participants</h2>
        {data.submissions.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--page-line)] bg-[var(--page-card)] p-8 text-center text-sm text-[var(--page-muted)]">
            No responses yet. Share the quiz link to start collecting them.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)]">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--page-line)] text-xs uppercase tracking-wide text-[var(--page-muted)]">
                  <th className="px-4 py-3 font-medium">Participant</th>
                  <th className="px-4 py-3 font-medium">Score</th>
                  <th className="px-4 py-3 font-medium">Submitted</th>
                </tr>
              </thead>
              <tbody>
                {data.submissions.map((s) => (
                  <tr key={s.submission_id} className="border-b border-[var(--page-line)] last:border-0">
                    <td className="px-4 py-3 text-[var(--page-ink)]">{s.username ?? "Unknown"}</td>
                    <td className="px-4 py-3 text-[var(--page-ink)]">
                      {s.score ?? "—"}{s.max_score ? ` / ${s.max_score}` : ""}
                    </td>
                    <td className="px-4 py-3 text-[var(--page-muted)]">{fmtDateTime(s.submitted_at)}</td>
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
          <h2 className="mb-3 text-lg font-semibold text-[var(--page-ink)]">Per-question breakdown</h2>
          <ul className="space-y-3">
            {data.question_stats.map((q, i) => {
              const pct = q.answered > 0 ? Math.round((q.correct / q.answered) * 100) : 0;
              return (
                <li key={q.question_id} className="rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)] p-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-medium text-[var(--page-ink)]">{i + 1}. {q.prompt}</span>
                    <span className="shrink-0 text-xs text-[var(--page-muted)]">{q.correct}/{q.answered} correct</span>
                  </div>
                  <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[var(--page-bg)]">
                    <div className="h-full rounded-full bg-[var(--brand)]" style={{ width: `${pct}%` }} />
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
