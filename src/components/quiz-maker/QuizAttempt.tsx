'use client';

// Participant attempt flow for /q/[slug]. Everything the participant touches goes through the
// security-definer RPCs (get_public_quiz / start_attempt / submit_quiz / get_my_result) — correct
// answers are never shipped to the browser before grading.

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Send,
  XCircle,
} from 'lucide-react';
import {
  getPublicQuiz,
  startAttempt,
  submitQuiz,
  getMyResult,
} from '@/lib/quiz/client';
import {
  isAlreadySubmitted,
  isRpcError,
  type AnswerInput,
  type PublicQuestion,
  type PublicQuiz,
  type ResultPayload,
} from '@/lib/quiz/types';

type Phase = 'loading' | 'unavailable' | 'intro' | 'attempt' | 'result';

function totalMarks(questions: PublicQuestion[]): number {
  return questions.reduce((sum, q) => sum + q.marks, 0);
}

function fmtClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

const START_ERRORS: Record<string, string> = {
  auth_required: 'Please sign in to attempt this quiz.',
  not_found:
    'This quiz isn’t available. The link may be wrong, or it may not be published.',
};

export default function QuizAttempt({ slug }: { slug: string }) {
  const [phase, setPhase] = useState<Phase>('loading');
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

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const q = await getPublicQuiz(slug);
        if (!active) return;
        if (!q) {
          setPhase('unavailable');
          return;
        }
        setQuiz(q);
        setPhase('intro');
      } catch {
        if (active) setPhase('unavailable');
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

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
        const stored = await getMyResult(submissionId);
        if (isRpcError(stored)) {
          setError('We couldn’t submit your answers. Please try again.');
          submittedRef.current = false;
          return;
        }
        setResult(stored);
      } else {
        setResult(res);
      }
      setTimeLeft(null);
      setPhase('result');
    } catch {
      setError(
        'We couldn’t submit your answers. Please check your connection and try again.'
      );
      submittedRef.current = false;
    } finally {
      setSubmitting(false);
    }
  }, [answers, questions, submissionId]);

  useEffect(() => {
    if (phase !== 'attempt' || !deadlineAt) return;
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
        setError(START_ERRORS[res.error] ?? 'This quiz couldn’t be started.');
        return;
      }
      if (isAlreadySubmitted(res)) {
        submittedRef.current = true;
        const stored = await getMyResult(res.submission_id);
        setSubmissionId(res.submission_id);
        if (isRpcError(stored)) {
          setError('You’ve already submitted this quiz.');
          return;
        }
        setResult(stored);
        setPhase('result');
        return;
      }
      setSubmissionId(res.submission_id);
      setDeadlineAt(res.deadline_at);
      setQuestions(res.questions);
      setPhase('attempt');
    } catch {
      setError('Something went wrong starting this quiz. Please try again.');
    } finally {
      setStarting(false);
    }
  }, [slug]);

  const answeredCount = questions.filter((q) => answers[q.id]).length;

  if (phase === 'loading') {
    return (
      <div className="flex items-center gap-2 py-24 text-sm text-[var(--text-2)]">
        <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
        <span>Loading quiz…</span>
      </div>
    );
  }

  if (phase === 'unavailable' || !quiz) {
    return (
      <div
        className="mx-auto max-w-md my-16 rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-8 text-center"
        style={{ boxShadow: '6px 6px 0 var(--shadow-hard)' }}
      >
        <AlertCircle className="w-8 h-8 mx-auto text-[var(--text-2)]" aria-hidden="true" />
        <h1
          className="mt-4 text-2xl font-normal text-[var(--text)]"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          Quiz unavailable
        </h1>
        <p className="mt-2 text-sm text-[var(--text-2)]">
          This quiz isn’t available. The link may be wrong, or the quiz may not be published yet.
        </p>
        <Link
          href="/"
          className="theme-link mt-6 inline-block text-sm font-semibold"
        >
          ← Back to ToolOut
        </Link>
      </div>
    );
  }

  if (phase === 'intro') {
    const count = quiz.questions.length;
    const marks = totalMarks(quiz.questions);
    const tl = quiz.settings.time_limit_seconds;
    return (
      <div className="mx-auto max-w-xl py-10">
        <div
          className="rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
          style={{ boxShadow: '6px 6px 0 var(--shadow-hard)' }}
        >
          <h1
            className="text-3xl font-normal text-[var(--text)]"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            {quiz.title}
          </h1>
          {quiz.description && (
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-2)]">
              {quiz.description}
            </p>
          )}

          <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3">
              <dt className="text-xs font-medium text-[var(--text-2)]">
                Questions
              </dt>
              <dd className="mt-0.5 text-lg font-bold font-mono text-[var(--text)]">
                {count}
              </dd>
            </div>
            <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3">
              <dt className="text-xs font-medium text-[var(--text-2)]">
                Total marks
              </dt>
              <dd className="mt-0.5 text-lg font-bold font-mono text-[var(--text)]">
                {marks}
              </dd>
            </div>
            <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3">
              <dt className="text-xs font-medium text-[var(--text-2)]">
                Time limit
              </dt>
              <dd className="mt-0.5 text-lg font-bold font-mono text-[var(--text)]">
                {tl ? `${Math.round(tl / 60)} min` : 'None'}
              </dd>
            </div>
          </dl>

          {error && (
            <p
              role="alert"
              className="mt-5 flex items-center gap-2 rounded-xl border-[1.5px] border-[var(--danger)] bg-[var(--danger-soft)] px-3.5 py-2.5 text-sm font-medium text-[var(--danger)]"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}

          <button
            type="button"
            onClick={handleStart}
            disabled={starting}
            className="editorial-btn-primary mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-50 cursor-pointer"
          >
            {starting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{starting ? 'Starting…' : 'Start quiz'}</span>
          </button>

          <p className="mt-4 text-xs leading-relaxed text-[var(--text-3)]">
            {tl
              ? 'The timer starts as soon as you begin and can’t be paused. '
              : ''}
            You can attempt this quiz once. Your answers are saved on ToolOut’s server so the quiz creator can score them.
          </p>
        </div>
      </div>
    );
  }

  if (phase === 'attempt') {
    const total = questions.length;
    const low = timeLeft !== null && timeLeft <= 30;
    return (
      <div className="mx-auto max-w-2xl py-6">
        {/* Sticky status bar: solid surface, zero backdrop-blur */}
        <div
          className="sticky top-[calc(var(--header-height)+8px)] z-10 mb-6 rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] px-4 py-3"
          style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--text)]">
                {quiz.title}
              </p>
              <p className="text-xs text-[var(--text-2)]">
                {answeredCount} of {total} answered
              </p>
            </div>
            {timeLeft !== null && (
              <span
                className={`flex shrink-0 items-center gap-1.5 rounded-xl border-[1.5px] px-3 py-1.5 text-sm font-mono font-bold tabular-nums ${
                  low
                    ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                    : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]'
                }`}
                aria-live="polite"
              >
                <Clock className="w-4 h-4" aria-hidden="true" />
                <span>{fmtClock(timeLeft)}</span>
              </span>
            )}
          </div>
        </div>

        <ol className="space-y-5">
          {questions.map((q, qi) => (
            <li
              key={q.id}
              className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5"
              style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
            >
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm font-semibold text-[var(--text)]">
                  <span className="text-[var(--text-3)] font-mono mr-1.5">
                    {qi + 1}.
                  </span>
                  {q.prompt}
                </p>
                <span className="shrink-0 text-xs font-mono text-[var(--text-2)]">
                  {q.marks} {q.marks === 1 ? 'mark' : 'marks'}
                </span>
              </div>
              <div
                className="mt-3.5 space-y-2"
                role="radiogroup"
                aria-label={`Question ${qi + 1}`}
              >
                {q.options.map((o) => {
                  const selected = answers[q.id] === o.id;
                  return (
                    <label
                      key={o.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border-[1.5px] px-3.5 py-2.5 text-sm transition-colors ${
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)] font-medium'
                          : 'border-[var(--border-soft)] bg-[var(--input)] text-[var(--text)] hover:border-[var(--border)]'
                      }`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        checked={selected}
                        onChange={() =>
                          setAnswers((a) => ({ ...a, [q.id]: o.id }))
                        }
                        className="h-4 w-4 accent-[var(--accent)]"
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
          <p
            role="alert"
            className="mt-5 flex items-center gap-2 rounded-xl border-[1.5px] border-[var(--danger)] bg-[var(--danger-soft)] px-3.5 py-2.5 text-sm font-medium text-[var(--danger)]"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}

        <button
          type="button"
          onClick={() => doSubmit()}
          disabled={submitting}
          className="editorial-btn-primary mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-50 cursor-pointer"
        >
          {submitting ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="w-4 h-4" aria-hidden="true" />
          )}
          <span>{submitting ? 'Submitting…' : 'Submit answers'}</span>
        </button>
        <p className="mt-3 text-center text-xs text-[var(--text-2)]">
          {answeredCount < total
            ? `${total - answeredCount} question${
                total - answeredCount === 1 ? '' : 's'
              } still unanswered.`
            : 'All questions answered.'}{' '}
          You can’t change answers after submitting.
        </p>
      </div>
    );
  }

  // phase === "result"
  if (!result || result.status === 'in_progress') {
    return (
      <div
        className="mx-auto max-w-xl my-16 rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-8 text-center"
        style={{ boxShadow: '6px 6px 0 var(--shadow-hard)' }}
      >
        <CheckCircle2 className="w-8 h-8 mx-auto text-[var(--success)]" aria-hidden="true" />
        <h1
          className="mt-4 text-2xl font-normal text-[var(--text)]"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          Response recorded
        </h1>
        <p className="mt-2 text-sm text-[var(--text-2)]">
          Thanks — your answers have been saved.
        </p>
        <Link
          href="/"
          className="theme-link mt-6 inline-block text-sm font-semibold"
        >
          ← Back to ToolOut
        </Link>
      </div>
    );
  }

  if (!result.visible) {
    return (
      <div
        className="mx-auto max-w-xl my-16 rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-8 text-center"
        style={{ boxShadow: '6px 6px 0 var(--shadow-hard)' }}
      >
        <CheckCircle2 className="w-8 h-8 mx-auto text-[var(--success)]" aria-hidden="true" />
        <h1
          className="mt-4 text-2xl font-normal text-[var(--text)]"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          Response submitted
        </h1>
        <p className="mt-2 text-sm text-[var(--text-2)] leading-relaxed">
          Your answers have been recorded. The quiz creator has chosen not to share scores, or they’ll become available after the quiz closes.
        </p>
        <Link
          href="/"
          className="theme-link mt-6 inline-block text-sm font-semibold"
        >
          ← Back to ToolOut
        </Link>
      </div>
    );
  }

  const pct =
    result.max_score > 0
      ? Math.round((result.score / result.max_score) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-2xl py-8">
      <div
        className="rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-6 text-center sm:p-8"
        style={{ boxShadow: '6px 6px 0 var(--shadow-hard)' }}
      >
        <p className="text-sm font-medium text-[var(--text-2)]">{quiz.title}</p>
        <p className="mt-3 text-4xl font-bold font-mono text-[var(--text)]">
          {result.score}
          <span className="text-2xl text-[var(--text-3)]">
            {' '}
            / {result.max_score}
          </span>
        </p>
        <p className="mt-1.5 text-sm font-bold font-mono text-[var(--accent)]">
          {pct}%
        </p>
      </div>

      <h2
        className="mb-4 mt-8 text-2xl font-normal text-[var(--text)]"
        style={{ fontFamily: 'var(--font-serif)' }}
      >
        Review
      </h2>
      <ol className="space-y-4">
        {result.breakdown.map((row, ri) => {
          const correctPick = row.selected_option_id === row.correct_option_id;
          return (
            <li
              key={row.question_id}
              className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5"
              style={{ boxShadow: '3px 3px 0 var(--shadow-hard)' }}
            >
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm font-semibold text-[var(--text)]">
                  <span className="text-[var(--text-3)] font-mono mr-1.5">
                    {ri + 1}.
                  </span>
                  {row.prompt}
                </p>
                <span
                  className={`shrink-0 font-mono text-xs font-bold ${
                    correctPick ? 'text-[var(--success)]' : 'text-[var(--danger)]'
                  }`}
                >
                  {row.awarded_marks}/{row.marks}
                </span>
              </div>
              <div className="mt-3.5 space-y-2">
                {row.options.map((o) => {
                  const isCorrect = o.id === row.correct_option_id;
                  const isPicked = o.id === row.selected_option_id;
                  const tone = isCorrect
                    ? 'border-[var(--success)] bg-[var(--success-soft)] text-[var(--text)] font-medium'
                    : isPicked
                    ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--text)] font-medium'
                    : 'border-[var(--border-soft)] bg-[var(--input)] text-[var(--text-2)]';
                  return (
                    <div
                      key={o.id}
                      className={`flex items-center gap-3 rounded-xl border-[1.5px] px-3.5 py-2.5 text-sm ${tone}`}
                    >
                      {isCorrect ? (
                        <CheckCircle2
                          className="w-4 h-4 shrink-0 text-[var(--success)]"
                          aria-hidden="true"
                        />
                      ) : isPicked ? (
                        <XCircle
                          className="w-4 h-4 shrink-0 text-[var(--danger)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <span className="inline-block w-4 h-4 shrink-0" />
                      )}
                      <span>{o.label}</span>
                      {isPicked && (
                        <span className="ml-auto shrink-0 text-xs font-semibold text-[var(--text-2)]">
                          Your answer
                        </span>
                      )}
                    </div>
                  );
                })}
                {row.selected_option_id === null && (
                  <p className="text-xs text-[var(--text-3)]">
                    You didn’t answer this question.
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <Link
        href="/"
        className="theme-link mt-8 inline-block text-sm font-semibold"
      >
        ← Back to ToolOut
      </Link>
    </div>
  );
}
