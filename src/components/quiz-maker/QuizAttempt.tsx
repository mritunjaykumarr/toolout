"use client";

// Participant attempt flow for /q/[slug]. Everything the participant touches goes through the
// security-definer RPCs (get_public_quiz / start_attempt / submit_quiz / get_my_result) — correct
// answers are never shipped to the browser before grading. The countdown is display-only; the
// server re-checks the persisted deadline on submit, so a tampered clock gains no time. See §10/§14.

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Send,
  XCircle,
} from "lucide-react";
import {
  getPublicQuiz,
  startAttempt,
  submitQuiz,
  getMyResult,
} from "@/lib/quiz/client";
import {
  isAlreadySubmitted,
  isRpcError,
  type AnswerInput,
  type PublicQuestion,
  type PublicQuiz,
  type ResultPayload,
} from "@/lib/quiz/types";

type Phase = "loading" | "unavailable" | "intro" | "attempt" | "result";

function totalMarks(questions: PublicQuestion[]): number {
  return questions.reduce((sum, q) => sum + q.marks, 0);
}
function fmtClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

const START_ERRORS: Record<string, string> = {
  auth_required: "Please sign in to attempt this quiz.",
  not_found: "This quiz isn’t available. The link may be wrong, or it may not be published.",
};

export default function QuizAttempt({ slug }: { slug: string }) {
  const [phase, setPhase] = useState<Phase>("loading");
  const [quiz, setQuiz] = useState<PublicQuiz | null>(null);
  const [questions, setQuestions] = useState<PublicQuestion[]>([]);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [deadlineAt, setDeadlineAt] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  const [result, setResult] = useState<ResultPayload | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submittedRef = useRef(false);

  // Load the public (sanitized) quiz for the intro screen.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const q = await getPublicQuiz(slug);
        if (!active) return;
        if (!q) {
          setPhase("unavailable");
          return;
        }
        setQuiz(q);
        setPhase("intro");
      } catch {
        if (active) setPhase("unavailable");
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  // Grade + finalize. `auto` marks a deadline-triggered submit (server enforces the real deadline).
  const doSubmit = useCallback(async () => {
    if (submittedRef.current || !submissionId) return;
    submittedRef.current = true;
    setSubmitting(true);
    setError(null);
    try {
      const payload: AnswerInput[] = questions.map((q) => ({
        question_id: q.id,
        selected_option_id: answers[q.id] ?? null,
      }));
      const res = await submitQuiz(submissionId, payload);
      if (isRpcError(res)) {
        // already_attempted / not_found → fetch the (possibly gated) stored result instead.
        const stored = await getMyResult(submissionId);
        if (isRpcError(stored)) {
          setError("We couldn’t submit your answers. Please try again.");
          submittedRef.current = false;
          return;
        }
        setResult(stored);
      } else {
        setResult(res);
      }
      setTimeLeft(null);
      setPhase("result");
    } catch {
      setError("We couldn’t submit your answers. Please check your connection and try again.");
      submittedRef.current = false;
    } finally {
      setSubmitting(false);
    }
  }, [answers, questions, submissionId]);

  // Display-only countdown. Recomputes from the persisted deadline each tick (so a backgrounded
  // tab can't drift), and fires a single auto-submit when it hits zero.
  useEffect(() => {
    if (phase !== "attempt" || !deadlineAt) return;
    const target = new Date(deadlineAt).getTime();
    const tick = () => {
      const remaining = Math.round((target - Date.now()) / 1000);
      setTimeLeft(remaining);
      if (remaining <= 0) {
        void doSubmit();
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [phase, deadlineAt, doSubmit]);

  const handleStart = useCallback(async () => {
    setStarting(true);
    setError(null);
    try {
      const res = await startAttempt(slug);
      if (isRpcError(res)) {
        setError(START_ERRORS[res.error] ?? "This quiz couldn’t be started.");
        return;
      }
      if (isAlreadySubmitted(res)) {
        // The participant already finished — show their stored result (visibility-gated server-side).
        submittedRef.current = true;
        const stored = await getMyResult(res.submission_id);
        setSubmissionId(res.submission_id);
        if (isRpcError(stored)) {
          setError("You’ve already submitted this quiz.");
          return;
        }
        setResult(stored);
        setPhase("result");
        return;
      }
      // Fresh attempt (or a resumed in-progress one — the deadline is whatever the server persisted).
      setSubmissionId(res.submission_id);
      setDeadlineAt(res.deadline_at);
      setQuestions(res.questions);
      setPhase("attempt");
    } catch {
      setError("Something went wrong starting this quiz. Please try again.");
    } finally {
      setStarting(false);
    }
  }, [slug]);

  const answeredCount = questions.filter((q) => answers[q.id]).length;

  if (phase === "loading") {
    return (
      <div className="flex items-center gap-2 py-24 text-sm text-[var(--page-muted)]">
        <Loader2 size={16} className="animate-spin" /> Loading quiz…
      </div>
    );
  }

  if (phase === "unavailable" || !quiz) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <AlertCircle size={32} className="mx-auto text-[var(--page-muted)]" />
        <h1 className="mt-4 text-xl font-semibold text-[var(--page-ink)]">Quiz unavailable</h1>
        <p className="mt-2 text-sm text-[var(--page-muted)]">
          This quiz isn’t available. The link may be wrong, or the quiz may not be published yet.
        </p>
        <Link href="/" className="mt-6 inline-block text-sm font-medium text-[var(--brand)]">
          ← Back to ToolOut
        </Link>
      </div>
    );
  }

  if (phase === "intro") {
    const count = quiz.questions.length;
    const marks = totalMarks(quiz.questions);
    const tl = quiz.settings.time_limit_seconds;
    return (
      <div className="mx-auto max-w-xl py-10">
        <div className="rounded-3xl border border-[var(--page-line)] bg-[var(--page-card)] p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-[var(--page-ink)]">{quiz.title}</h1>
          {quiz.description && (
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[var(--page-muted)]">
              {quiz.description}
            </p>
          )}

          <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl border border-[var(--page-line)] bg-[var(--page-bg)] p-3">
              <dt className="text-xs text-[var(--page-muted)]">Questions</dt>
              <dd className="mt-0.5 text-lg font-semibold text-[var(--page-ink)]">{count}</dd>
            </div>
            <div className="rounded-2xl border border-[var(--page-line)] bg-[var(--page-bg)] p-3">
              <dt className="text-xs text-[var(--page-muted)]">Total marks</dt>
              <dd className="mt-0.5 text-lg font-semibold text-[var(--page-ink)]">{marks}</dd>
            </div>
            <div className="rounded-2xl border border-[var(--page-line)] bg-[var(--page-bg)] p-3">
              <dt className="text-xs text-[var(--page-muted)]">Time limit</dt>
              <dd className="mt-0.5 text-lg font-semibold text-[var(--page-ink)]">
                {tl ? `${Math.round(tl / 60)} min` : "None"}
              </dd>
            </div>
          </dl>

          {error && (
            <p className="mt-5 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-500">
              <AlertCircle size={15} /> {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleStart}
            disabled={starting}
            className="primary-action mt-6 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold disabled:opacity-60"
          >
            {starting ? <Loader2 size={16} className="animate-spin" /> : null}
            {starting ? "Starting…" : "Start quiz"}
          </button>

          <p className="mt-4 text-xs leading-relaxed text-[var(--page-muted)]">
            {tl
              ? "The timer starts as soon as you begin and can’t be paused. "
              : ""}
            You can attempt this quiz once. Your answers are saved on ToolOut’s server so the quiz
            creator can score them — this quiz is not processed entirely in your browser.
          </p>
        </div>
      </div>
    );
  }

  if (phase === "attempt") {
    const total = questions.length;
    const low = timeLeft !== null && timeLeft <= 30;
    return (
      <div className="mx-auto max-w-2xl py-6">
        {/* Sticky status bar: live progress + display-only countdown. */}
        <div className="sticky top-[var(--header-height)] z-10 -mx-4 mb-6 border-b border-[var(--page-line)] bg-[var(--page-bg)]/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:px-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--page-ink)]">{quiz.title}</p>
              <p className="text-xs text-[var(--page-muted)]">
                {answeredCount} of {total} answered
              </p>
            </div>
            {timeLeft !== null && (
              <span
                className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold tabular-nums ${
                  low
                    ? "border-red-500/40 bg-red-500/10 text-red-500"
                    : "border-[var(--page-line)] bg-[var(--page-card)] text-[var(--page-ink)]"
                }`}
                aria-live="polite"
              >
                <Clock size={14} /> {fmtClock(timeLeft)}
              </span>
            )}
          </div>
        </div>

        <ol className="space-y-5">
          {questions.map((q, qi) => (
            <li
              key={q.id}
              className="rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)] p-5"
            >
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm font-medium text-[var(--page-ink)]">
                  <span className="text-[var(--page-muted)]">{qi + 1}.</span> {q.prompt}
                </p>
                <span className="shrink-0 text-xs text-[var(--page-muted)]">
                  {q.marks} {q.marks === 1 ? "mark" : "marks"}
                </span>
              </div>
              <div className="mt-3 space-y-2" role="radiogroup" aria-label={`Question ${qi + 1}`}>
                {q.options.map((o) => {
                  const selected = answers[q.id] === o.id;
                  return (
                    <label
                      key={o.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                        selected
                          ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--page-ink)]"
                          : "border-[var(--page-line)] bg-[var(--page-bg)] text-[var(--page-ink)] hover:border-[var(--brand)]/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        checked={selected}
                        onChange={() => setAnswers((a) => ({ ...a, [q.id]: o.id }))}
                        className="h-4 w-4 accent-[var(--brand)]"
                      />
                      <span>{o.label}</span>
                    </label>
                  );
                })}
              </div>
            </li>
          ))}
        </ol>

        {error && (
          <p className="mt-5 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-500">
            <AlertCircle size={15} /> {error}
          </p>
        )}

        <button
          type="button"
          onClick={() => doSubmit()}
          disabled={submitting}
          className="primary-action mt-6 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold disabled:opacity-60"
        >
          {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={15} />}
          {submitting ? "Submitting…" : "Submit answers"}
        </button>
        <p className="mt-3 text-center text-xs text-[var(--page-muted)]">
          {answeredCount < total
            ? `${total - answeredCount} question${total - answeredCount === 1 ? "" : "s"} still unanswered.`
            : "All questions answered."}{" "}
          You can’t change answers after submitting.
        </p>
      </div>
    );
  }

  // phase === "result"
  if (!result || result.status === "in_progress") {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <CheckCircle2 size={32} className="mx-auto text-[var(--brand)]" />
        <h1 className="mt-4 text-xl font-semibold text-[var(--page-ink)]">Response recorded</h1>
        <p className="mt-2 text-sm text-[var(--page-muted)]">Thanks — your answers have been saved.</p>
        <Link href="/" className="mt-6 inline-block text-sm font-medium text-[var(--brand)]">
          ← Back to ToolOut
        </Link>
      </div>
    );
  }

  if (!result.visible) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <CheckCircle2 size={32} className="mx-auto text-[var(--brand)]" />
        <h1 className="mt-4 text-xl font-semibold text-[var(--page-ink)]">Response submitted</h1>
        <p className="mt-2 text-sm text-[var(--page-muted)]">
          Your answers have been recorded. The quiz creator has chosen not to share scores, or
          they’ll become available after the quiz closes.
        </p>
        <Link href="/" className="mt-6 inline-block text-sm font-medium text-[var(--brand)]">
          ← Back to ToolOut
        </Link>
      </div>
    );
  }

  const pct = result.max_score > 0 ? Math.round((result.score / result.max_score) * 100) : 0;
  return (
    <div className="mx-auto max-w-2xl py-8">
      <div className="rounded-3xl border border-[var(--page-line)] bg-[var(--page-card)] p-6 text-center sm:p-8">
        <p className="text-sm text-[var(--page-muted)]">{quiz.title}</p>
        <p className="mt-3 text-4xl font-bold text-[var(--page-ink)]">
          {result.score}
          <span className="text-2xl text-[var(--page-muted)]"> / {result.max_score}</span>
        </p>
        <p className="mt-1 text-sm font-medium text-[var(--brand)]">{pct}%</p>
      </div>

      <h2 className="mb-3 mt-8 text-lg font-semibold text-[var(--page-ink)]">Review</h2>
      <ol className="space-y-4">
        {result.breakdown.map((row, ri) => {
          const correctPick = row.selected_option_id === row.correct_option_id;
          return (
            <li
              key={row.question_id}
              className="rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)] p-5"
            >
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm font-medium text-[var(--page-ink)]">
                  <span className="text-[var(--page-muted)]">{ri + 1}.</span> {row.prompt}
                </p>
                <span
                  className={`shrink-0 text-xs font-semibold ${
                    correctPick ? "text-emerald-500" : "text-red-500"
                  }`}
                >
                  {row.awarded_marks}/{row.marks}
                </span>
              </div>
              <div className="mt-3 space-y-2">
                {row.options.map((o) => {
                  const isCorrect = o.id === row.correct_option_id;
                  const isPicked = o.id === row.selected_option_id;
                  const tone = isCorrect
                    ? "border-emerald-500/40 bg-emerald-500/10 text-[var(--page-ink)]"
                    : isPicked
                      ? "border-red-500/40 bg-red-500/10 text-[var(--page-ink)]"
                      : "border-[var(--page-line)] bg-[var(--page-bg)] text-[var(--page-muted)]";
                  return (
                    <div
                      key={o.id}
                      className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${tone}`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 size={15} className="shrink-0 text-emerald-500" />
                      ) : isPicked ? (
                        <XCircle size={15} className="shrink-0 text-red-500" />
                      ) : (
                        <span className="inline-block h-[15px] w-[15px] shrink-0" />
                      )}
                      <span>{o.label}</span>
                      {isPicked && (
                        <span className="ml-auto shrink-0 text-xs text-[var(--page-muted)]">
                          Your answer
                        </span>
                      )}
                    </div>
                  );
                })}
                {row.selected_option_id === null && (
                  <p className="text-xs text-[var(--page-muted)]">You didn’t answer this question.</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <Link href="/" className="mt-8 inline-block text-sm font-medium text-[var(--brand)]">
        ← Back to ToolOut
      </Link>
    </div>
  );
}
