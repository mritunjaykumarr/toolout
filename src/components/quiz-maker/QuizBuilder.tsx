"use client";

// Quiz builder — orchestrator. Owns all state and the data-layer calls (load/save/publish/close);
// the UI is composed from presentational pieces in ./builder. Structural editing (questions/
// options/settings) is offered only while the quiz is a draft; once published the content is locked
// (its live submissions depend on it) and the panel switches to a read-only view with share/close
// controls. Save is explicit — there is no autosave. See quiz.md §13.

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Link2, Loader2 } from "lucide-react";
import { loadQuizForEdit, saveQuiz, publishQuiz, closeQuiz, DEFAULT_SETTINGS } from "@/lib/quiz/client";
import type {
  OptionDraft,
  QuestionDraft,
  QuizSettings,
  QuizStatus,
  ResultsVisibility,
} from "@/lib/quiz/types";

import QuizBuilderHeader from "./builder/QuizBuilderHeader";
import QuizDetailsCard from "./builder/QuizDetailsCard";
import QuestionCard from "./builder/QuestionCard";
import AddQuestionButton from "./builder/AddQuestionButton";
import ReadOnlyQuestions from "./builder/ReadOnlyQuestions";
import QuizOverviewCard from "./builder/QuizOverviewCard";
import QuizSettingsCard from "./builder/QuizSettingsCard";
import QuizTipsCard from "./builder/QuizTipsCard";
import PublishQuizModal from "./builder/PublishQuizModal";
import ShareQuizModal from "./builder/ShareQuizModal";
import PreviewModal from "./builder/PreviewModal";
import { Card } from "./builder/primitives";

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

export default function QuizBuilder({ quizId }: { quizId: string }) {
  const [status, setStatus] = useState<QuizStatus>("draft");
  const [slug, setSlug] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<ResultsVisibility>("immediate");
  const [timeLimitMin, setTimeLimitMin] = useState("");
  const [questions, setQuestions] = useState<QuestionDraft[]>([]);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showPublish, setShowPublish] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const readOnly = status !== "draft";
  const skipDirty = useRef(true);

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

  // Track unsaved changes. Skip the first run after load so a freshly loaded quiz reads as "Saved".
  useEffect(() => {
    if (loading) return;
    if (skipDirty.current) {
      skipDirty.current = false;
      return;
    }
    setDirty(true);
  }, [title, description, visibility, timeLimitMin, questions, loading]);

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
  const removeQuestion = (qid: string) => {
    if (!window.confirm("Delete this question?")) return;
    setQuestions((qs) => qs.filter((q) => q.id !== qid));
  };
  const duplicateQuestion = (qid: string) =>
    setQuestions((qs) => {
      const idx = qs.findIndex((q) => q.id === qid);
      if (idx < 0) return qs;
      const src = qs[idx];
      const copy: QuestionDraft = {
        ...src,
        id: uid(),
        options: src.options.map((o) => ({ ...o, id: uid() })),
      };
      const next = qs.slice();
      next.splice(idx + 1, 0, copy);
      return next;
    });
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

  const toggleCollapse = (qid: string) => setCollapsed((c) => ({ ...c, [qid]: !c[qid] }));

  const currentSettings = useCallback(
    (): QuizSettings => ({
      time_limit_seconds:
        timeLimitMin.trim() && Number(timeLimitMin) > 0 ? Math.round(Number(timeLimitMin) * 60) : null,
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
      setDirty(false);
      setNotice("Draft saved.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  };

  // Header "Publish" → validate first, then open the confirmation modal.
  const handlePublishClick = () => {
    setNotice(null);
    const problem = validate(title, questions);
    if (problem) {
      setError(problem);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setError(null);
    setShowPublish(true);
  };

  // Modal confirm → the real publish (save + assign slug + flip status).
  const doPublish = async () => {
    setError(null);
    setPublishing(true);
    try {
      await persist();
      const newSlug = await publishQuiz(quizId);
      setSlug(newSlug);
      setStatus("published");
      setDirty(false);
      setShowPublish(false);
      setShowShare(true);
      setNotice("Published — your share link is ready.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not publish.");
      setShowPublish(false);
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

  const shareUrl = slug
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/q/${slug}`
    : "";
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

  const saveState = saving ? "saving" : dirty ? "dirty" : "saved";

  return (
    <>
      <QuizBuilderHeader
        status={status}
        saving={saving}
        publishing={publishing}
        saveState={saveState}
        onPreview={() => setShowPreview(true)}
        onSave={handleSave}
        onPublish={handlePublishClick}
        onClose={handleClose}
      />

      <div className="mt-5 space-y-4">
        {readOnly && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[var(--qb-line)] bg-[var(--page-card)] p-4 text-sm text-[var(--page-muted)]">
            <span className="mt-0.5 shrink-0 text-[var(--brand)]">
              <Link2 size={16} />
            </span>
            <span>
              This quiz is <b className="text-[var(--page-ink)]">{status}</b>, so its questions are locked
              to protect existing responses. Share the link or view results below.
            </span>
          </div>
        )}
        {error && (
          <p
            role="alert"
            className="rounded-lg border border-[color-mix(in_srgb,var(--qb-danger)_45%,transparent)] bg-[var(--qb-danger-soft)] px-4 py-2.5 text-sm text-[var(--qb-danger)]"
          >
            {error}
          </p>
        )}
        {notice && (
          <p
            role="status"
            className="rounded-lg border border-[color-mix(in_srgb,var(--brand)_35%,transparent)] bg-[color-mix(in_srgb,var(--brand)_12%,transparent)] px-4 py-2.5 text-sm text-[var(--brand)]"
          >
            {notice}
          </p>
        )}
      </div>

      <div className="qb-layout mt-4">
        {/* Main builder column */}
        <main className="min-w-0 space-y-4">
          <QuizDetailsCard
            title={title}
            description={description}
            timeLimitMin={timeLimitMin}
            visibility={visibility}
            readOnly={readOnly}
            titleInvalid={!!error && !title.trim()}
            onTitle={setTitle}
            onDescription={setDescription}
            onTimeLimit={setTimeLimitMin}
            onVisibility={setVisibility}
          />

          {readOnly ? (
            <ReadOnlyQuestions questions={questions} />
          ) : (
            <div className="space-y-4">
              {questions.map((q, i) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  index={i}
                  total={questions.length}
                  collapsed={!!collapsed[q.id]}
                  onToggleCollapse={() => toggleCollapse(q.id)}
                  onMoveUp={() => moveQuestion(i, -1)}
                  onMoveDown={() => moveQuestion(i, 1)}
                  onDuplicate={() => duplicateQuestion(q.id)}
                  onDelete={() => removeQuestion(q.id)}
                  onPrompt={(v) => patchQuestion(q.id, { prompt: v })}
                  onMarks={(v) => patchQuestion(q.id, { marks: v })}
                  onOptionLabel={(oid, label) => patchOption(q.id, oid, { label })}
                  onSelectCorrect={(oid) => setCorrect(q.id, oid)}
                  onAddOption={() => addOption(q.id)}
                  onRemoveOption={(oid) => removeOption(q.id, oid)}
                />
              ))}
              <AddQuestionButton onClick={addQuestion} />
            </div>
          )}

          {slug && (
            <Card title="Share link" subtitle="Anyone signed in can attempt this quiz once.">
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={shareUrl}
                  onFocus={(e) => e.target.select()}
                  className="qb-input font-mono text-[13px]"
                />
                <button type="button" onClick={handleCopy} className="qb-btn qb-btn--secondary shrink-0">
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </Card>
          )}

          <div className="flex items-center border-t border-[var(--qb-line)] pt-4">
            <Link
              href={`/tools/quiz-maker/${quizId}/results`}
              className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-[var(--brand)]"
            >
              View results →
            </Link>
          </div>
        </main>

        {/* Sidebar */}
        <aside className="min-w-0">
          <div className="qb-sidebar-sticky space-y-4">
            <QuizOverviewCard questions={questions} timeLimitMin={timeLimitMin} />
            <QuizSettingsCard />
            <QuizTipsCard />
          </div>
        </aside>
      </div>

      <PublishQuizModal
        open={showPublish}
        publishing={publishing}
        questions={questions}
        timeLimitMin={timeLimitMin}
        onCancel={() => setShowPublish(false)}
        onConfirm={doPublish}
      />
      <ShareQuizModal
        open={showShare}
        shareUrl={shareUrl}
        copied={copied}
        onCopy={handleCopy}
        onClose={() => setShowShare(false)}
      />
      <PreviewModal
        open={showPreview}
        onClose={() => setShowPreview(false)}
        title={title}
        description={description}
        questions={questions}
        timeLimitMin={timeLimitMin}
      />
    </>
  );
}
