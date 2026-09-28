"use client";

// Quiz builder. Structural editing (questions/options/settings) is offered only while the quiz is
// a draft; once published the content is locked (its live submissions depend on it) and the panel
// switches to a read-only view with share/close controls. Save is explicit. See quiz.md §13.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Loader2,
  Lock,
  Plus,
  Save,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { loadQuizForEdit, saveQuiz, publishQuiz, closeQuiz, DEFAULT_SETTINGS } from "@/lib/quiz/client";
import type {
  OptionDraft,
  QuestionDraft,
  QuizSettings,
  QuizStatus,
  ResultsVisibility,
} from "@/lib/quiz/types";

const uid = () => crypto.randomUUID();
const newOption = (): OptionDraft => ({ id: uid(), label: "", is_correct: false, position: 0 });
const newQuestion = (): QuestionDraft => ({
  id: uid(),
  prompt: "",
  marks: 1,
  position: 0,
  options: [newOption(), newOption()],
});

// Publish gate: real, structural validation (no fake checks). Returns the first problem, or null.
function validate(title: string, questions: QuestionDraft[]): string | null {
  if (!title.trim()) return "Give your quiz a title.";
  if (questions.length === 0) return "Add at least one question before publishing.";
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const n = i + 1;
    if (!q.prompt.trim()) return `Question ${n} needs a prompt.`;
    if (q.options.length < 2) return `Question ${n} needs at least two options.`;
    if (q.options.some((o) => !o.label.trim())) return `Every option in question ${n} needs text.`;
    if (q.options.filter((o) => o.is_correct).length !== 1)
      return `Mark exactly one correct answer in question ${n}.`;
  }
  return null;
}

const inputCls =
  "w-full rounded-lg border border-[var(--page-line)] bg-[var(--page-bg)] px-3 py-2 text-sm text-[var(--page-ink)] outline-none transition-colors focus:border-[var(--brand)]";
const ghostBtn =
  "inline-flex items-center gap-1.5 rounded-lg border border-[var(--page-line)] px-3 py-1.5 text-xs font-medium text-[var(--page-ink)] transition-colors hover:border-[var(--brand)] disabled:opacity-50";

export default function QuizBuilder({ quizId }: { quizId: string }) {
  const [status, setStatus] = useState<QuizStatus>("draft");
  const [slug, setSlug] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<ResultsVisibility>("immediate");
  const [timeLimitMin, setTimeLimitMin] = useState("");
  const [questions, setQuestions] = useState<QuestionDraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const readOnly = status !== "draft";

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const quiz = await loadQuizForEdit(quizId);
        if (!active) return;
        setStatus(quiz.status);
        setSlug(quiz.slug);
        setTitle(quiz.title === "Untitled quiz" ? "" : quiz.title);
        setDescription(quiz.description ?? "");
        const s = { ...DEFAULT_SETTINGS, ...(quiz.settings ?? {}) } as QuizSettings;
        setVisibility(s.results_visibility);
        setTimeLimitMin(s.time_limit_seconds ? String(Math.round(s.time_limit_seconds / 60)) : "");
        setQuestions(
          quiz.questions.map((q) => ({
            id: q.id,
            prompt: q.prompt,
            marks: q.marks,
            position: q.position,
            options: q.options.map((o) => ({
              id: o.id,
              label: o.label,
              is_correct: o.is_correct,
              position: o.position,
            })),
          })),
        );
      } catch (e) {
        if (active) setLoadError(e instanceof Error ? e.message : "Could not load this quiz.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [quizId]);

  // @@HANDLERS@@
  const patchQuestion = (qid: string, patch: Partial<QuestionDraft>) =>
    setQuestions((qs) => qs.map((q) => (q.id === qid ? { ...q, ...patch } : q)));

  const patchOption = (qid: string, oid: string, patch: Partial<OptionDraft>) =>
    setQuestions((qs) =>
      qs.map((q) =>
        q.id === qid
          ? { ...q, options: q.options.map((o) => (o.id === oid ? { ...o, ...patch } : o)) }
          : q,
      ),
    );

  const setCorrect = (qid: string, oid: string) =>
    setQuestions((qs) =>
      qs.map((q) =>
        q.id === qid
          ? { ...q, options: q.options.map((o) => ({ ...o, is_correct: o.id === oid })) }
          : q,
      ),
    );

  const addQuestion = () => setQuestions((qs) => [...qs, newQuestion()]);
  const removeQuestion = (qid: string) => setQuestions((qs) => qs.filter((q) => q.id !== qid));
  const moveQuestion = (idx: number, dir: -1 | 1) =>
    setQuestions((qs) => {
      const next = qs.slice();
      const j = idx + dir;
      if (j < 0 || j >= next.length) return qs;
      [next[idx], next[j]] = [next[j], next[idx]];
      return next;
    });

  const addOption = (qid: string) =>
    setQuestions((qs) =>
      qs.map((q) => (q.id === qid ? { ...q, options: [...q.options, newOption()] } : q)),
    );
  const removeOption = (qid: string, oid: string) =>
    setQuestions((qs) =>
      qs.map((q) =>
        q.id === qid && q.options.length > 2
          ? { ...q, options: q.options.filter((o) => o.id !== oid) }
          : q,
      ),
    );

  const currentSettings = useCallback(
    (): QuizSettings => ({
      time_limit_seconds: timeLimitMin.trim() && Number(timeLimitMin) > 0 ? Math.round(Number(timeLimitMin) * 60) : null,
      results_visibility: visibility,
      require_login: true,
    }),
    [timeLimitMin, visibility],
  );

  const persist = useCallback(async () => {
    await saveQuiz(quizId, { title, description, settings: currentSettings(), questions });
  }, [quizId, title, description, currentSettings, questions]);

  const handleSave = async () => {
    setError(null);
    setNotice(null);
    setSaving(true);
    try {
      await persist();
      setNotice("Draft saved.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    setError(null);
    setNotice(null);
    const problem = validate(title, questions);
    if (problem) {
      setError(problem);
      return;
    }
    setPublishing(true);
    try {
      await persist();
      const newSlug = await publishQuiz(quizId);
      setSlug(newSlug);
      setStatus("published");
      setNotice("Published — your share link is ready below.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not publish.");
    } finally {
      setPublishing(false);
    }
  };

  const handleClose = async () => {
    if (!window.confirm("Close this quiz? Participants will no longer be able to attempt it.")) return;
    setError(null);
    try {
      await closeQuiz(quizId);
      setStatus("closed");
      setNotice("Quiz closed. No new attempts will be accepted.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not close the quiz.");
    }
  };

  const shareUrl = slug ? `${typeof window !== "undefined" ? window.location.origin : ""}/q/${slug}` : "";
  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  // @@RENDER@@
  if (loading) {
    return (
      <div className="flex items-center gap-2 py-16 text-sm text-[var(--page-muted)]">
        <Loader2 size={16} className="animate-spin" /> Loading quiz…
      </div>
    );
  }
  if (loadError) {
    return (
      <div className="py-16">
        <p className="text-[var(--page-ink)]">{loadError}</p>
        <Link href="/tools/quiz-maker" className="mt-3 inline-block text-sm text-[var(--brand)]">
          ← Back to your quizzes
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/tools/quiz-maker"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--page-muted)] transition-colors hover:text-[var(--page-ink)]"
        >
          <ArrowLeft size={15} /> Your quizzes
        </Link>
        <span className="rounded-full border border-[var(--page-line)] px-3 py-1 text-xs font-medium capitalize text-[var(--page-muted)]">
          {status}
        </span>
      </div>

      {readOnly && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[var(--page-line)] bg-[var(--page-card)] p-4 text-sm text-[var(--page-muted)]">
          <Lock size={16} className="mt-0.5 shrink-0 text-[var(--brand)]" />
          <span>
            This quiz is <b className="text-[var(--page-ink)]">{status}</b>, so its questions are locked to
            protect existing responses. Share the link or view results below.
          </span>
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-500">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-lg border border-[color-mix(in_srgb,var(--brand)_35%,transparent)] bg-[color-mix(in_srgb,var(--brand)_12%,transparent)] px-4 py-2.5 text-sm text-[var(--brand)]">
          {notice}
        </p>
      )}

      {/* Meta */}
      <div className="rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)] p-5 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[var(--page-muted)]">Quiz title</span>
          <input
            className={inputCls}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. JavaScript Basics — Week 1"
            disabled={readOnly}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[var(--page-muted)]">Description (optional)</span>
          <textarea
            className={`${inputCls} min-h-[72px] resize-y`}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Shown to participants before they start."
            disabled={readOnly}
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[var(--page-muted)]">Time limit (minutes)</span>
            <input
              type="number"
              min={0}
              className={inputCls}
              value={timeLimitMin}
              onChange={(e) => setTimeLimitMin(e.target.value)}
              placeholder="Leave blank for untimed"
              disabled={readOnly}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[var(--page-muted)]">Show results to participants</span>
            <select
              className={inputCls}
              value={visibility}
              onChange={(e) => setVisibility(e.target.value as ResultsVisibility)}
              disabled={readOnly}
            >
              <option value="immediate">Immediately after submitting</option>
              <option value="after_close">Only after I close the quiz</option>
              <option value="never">Never (only I see scores)</option>
            </select>
          </label>
        </div>
        <p className="text-xs text-[var(--page-muted)]">
          Sign-in is required to attempt, so each person can submit once. Responses are stored on
          ToolOut&apos;s server — this tool is not fully in-browser.
        </p>
      </div>

      {/* @@QUESTIONS@@ */}
      {readOnly ? (
        <div className="space-y-3">
          {questions.map((q, i) => (
            <div key={q.id} className="rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)] p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-medium text-[var(--page-ink)]">
                  {i + 1}. {q.prompt}
                </h3>
                <span className="shrink-0 text-xs text-[var(--page-muted)]">{q.marks} {q.marks === 1 ? "mark" : "marks"}</span>
              </div>
              <ul className="mt-3 space-y-1.5">
                {q.options.map((o) => (
                  <li
                    key={o.id}
                    className={`flex items-center gap-2 text-sm ${o.is_correct ? "text-[var(--brand)] font-medium" : "text-[var(--page-muted)]"}`}
                  >
                    {o.is_correct ? <Check size={15} /> : <span className="inline-block h-[15px] w-[15px]" />}
                    {o.label}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((q, i) => (
            <div key={q.id} className="rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)] p-5 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-[var(--page-ink)]">Question {i + 1}</span>
                <div className="ml-auto flex items-center gap-1">
                  <button type="button" onClick={() => moveQuestion(i, -1)} disabled={i === 0} className={ghostBtn} aria-label="Move up">
                    <ChevronUp size={14} />
                  </button>
                  <button type="button" onClick={() => moveQuestion(i, 1)} disabled={i === questions.length - 1} className={ghostBtn} aria-label="Move down">
                    <ChevronDown size={14} />
                  </button>
                  <button type="button" onClick={() => removeQuestion(q.id)} className={`${ghostBtn} hover:!border-red-500/50 hover:text-red-500`} aria-label="Delete question">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <textarea
                className={`${inputCls} min-h-[56px] resize-y`}
                value={q.prompt}
                onChange={(e) => patchQuestion(q.id, { prompt: e.target.value })}
                placeholder="Question prompt"
              />
              <div className="space-y-2">
                {q.options.map((o) => (
                  <div key={o.id} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`correct-${q.id}`}
                      checked={o.is_correct}
                      onChange={() => setCorrect(q.id, o.id)}
                      className="h-4 w-4 shrink-0 accent-[var(--brand)]"
                      aria-label="Mark as correct answer"
                    />
                    <input
                      className={inputCls}
                      value={o.label}
                      onChange={(e) => patchOption(q.id, o.id, { label: e.target.value })}
                      placeholder="Answer option"
                    />
                    <button
                      type="button"
                      onClick={() => removeOption(q.id, o.id)}
                      disabled={q.options.length <= 2}
                      className={`${ghostBtn} px-2`}
                      aria-label="Remove option"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button type="button" onClick={() => addOption(q.id)} className={ghostBtn}>
                  <Plus size={13} /> Add option
                </button>
                <label className="flex items-center gap-2 text-xs text-[var(--page-muted)]">
                  Marks
                  <input
                    type="number"
                    min={1}
                    value={q.marks}
                    onChange={(e) => patchQuestion(q.id, { marks: Math.max(1, Math.floor(Number(e.target.value) || 1)) })}
                    className="w-16 rounded-lg border border-[var(--page-line)] bg-[var(--page-bg)] px-2 py-1 text-sm text-[var(--page-ink)] outline-none focus:border-[var(--brand)]"
                  />
                </label>
              </div>
              <p className="text-xs text-[var(--page-muted)]">Select the radio next to the one correct answer.</p>
            </div>
          ))}
          <button
            type="button"
            onClick={addQuestion}
            className="w-full rounded-2xl border border-dashed border-[var(--page-line)] py-4 text-sm font-medium text-[var(--page-muted)] transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]"
          >
            <Plus size={15} className="mr-1.5 inline" /> Add question
          </button>
        </div>
      )}

      {/* Share link (once published) */}
      {slug && (
        <div className="rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)] p-4">
          <span className="mb-1.5 block text-xs font-medium text-[var(--page-muted)]">Share link</span>
          <div className="flex items-center gap-2">
            <input readOnly value={shareUrl} className={`${inputCls} font-mono text-xs`} onFocus={(e) => e.target.select()} />
            <button type="button" onClick={handleCopy} className={ghostBtn}>
              {copied ? <Check size={13} className="text-[var(--brand)]" /> : <Copy size={13} />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      )}

      {/* Footer actions */}
      <div className="flex flex-wrap items-center gap-3 border-t border-[var(--page-line)] pt-5">
        {status === "draft" && (
          <>
            <button type="button" onClick={handleSave} disabled={saving} className={`${ghostBtn} px-4 py-2 text-sm`}>
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save draft
            </button>
            <button type="button" onClick={handlePublish} disabled={publishing} className="primary-action inline-flex items-center gap-2 disabled:opacity-60">
              {publishing ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} Publish
            </button>
          </>
        )}
        {status === "published" && (
          <button type="button" onClick={handleClose} className={`${ghostBtn} px-4 py-2 text-sm`}>
            <Lock size={15} /> Close quiz
          </button>
        )}
        <Link
          href={`/tools/quiz-maker/${quizId}/results`}
          className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-[var(--brand)]"
        >
          View results →
        </Link>
      </div>
    </div>
  );
}
