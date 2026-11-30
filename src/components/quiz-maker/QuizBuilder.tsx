'use client';

// Quiz builder — orchestrator. Owns all state and the data-layer calls (load/save/publish/close).

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Link2, Loader2 } from 'lucide-react';
import {
  loadQuizForEdit,
  saveQuiz,
  publishQuiz,
  closeQuiz,
  DEFAULT_SETTINGS,
} from '@/lib/quiz/client';
import type {
  OptionDraft,
  QuestionDraft,
  QuizSettings,
  QuizStatus,
  ResultsVisibility,
} from '@/lib/quiz/types';

import QuizBuilderHeader from './builder/QuizBuilderHeader';
import QuizDetailsCard from './builder/QuizDetailsCard';
import QuestionCard from './builder/QuestionCard';
import AddQuestionButton from './builder/AddQuestionButton';
import ReadOnlyQuestions from './builder/ReadOnlyQuestions';
import QuizOverviewCard from './builder/QuizOverviewCard';
import QuizSettingsCard from './builder/QuizSettingsCard';
import QuizTipsCard from './builder/QuizTipsCard';
import PublishQuizModal from './builder/PublishQuizModal';
import ShareQuizModal from './builder/ShareQuizModal';
import PreviewModal from './builder/PreviewModal';
import { Card, QB_INPUT_CLASS } from './builder/primitives';

const uid = () => crypto.randomUUID();
const newOption = (): OptionDraft => ({
  id: uid(),
  label: '',
  is_correct: false,
  position: 0,
});
const newQuestion = (): QuestionDraft => ({
  id: uid(),
  prompt: '',
  marks: 1,
  position: 0,
  options: [newOption(), newOption()],
});

function validate(title: string, questions: QuestionDraft[]): string | null {
  if (!title.trim()) return 'Give your quiz a title.';
  if (questions.length === 0)
    return 'Add at least one question before publishing.';
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const n = i + 1;
    if (!q.prompt.trim()) return `Question ${n} needs a prompt.`;
    if (q.options.length < 2) return `Question ${n} needs at least two options.`;
    if (q.options.some((o) => !o.label.trim()))
      return `Every option in question ${n} needs text.`;
    if (q.options.filter((o) => o.is_correct).length !== 1)
      return `Mark exactly one correct answer in question ${n}.`;
  }
  return null;
}

export default function QuizBuilder({ quizId }: { quizId: string }) {
  const [status, setStatus] = useState<QuizStatus>('draft');
  const [slug, setSlug] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState<ResultsVisibility>('immediate');
  const [timeLimitMin, setTimeLimitMin] = useState('');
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

  const readOnly = status !== 'draft';
  const skipDirty = useRef(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const quiz = await loadQuizForEdit(quizId);
        if (!active) return;
        setStatus(quiz.status);
        setSlug(quiz.slug);
        setTitle(quiz.title === 'Untitled quiz' ? '' : quiz.title);
        setDescription(quiz.description ?? '');
        const s = {
          ...DEFAULT_SETTINGS,
          ...(quiz.settings ?? {}),
        } as QuizSettings;
        setVisibility(s.results_visibility);
        setTimeLimitMin(
          s.time_limit_seconds
            ? String(Math.round(s.time_limit_seconds / 60))
            : ''
        );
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
          }))
        );
      } catch (e) {
        if (active) {
          setLoadError(
            e instanceof Error ? e.message : 'Could not load this quiz.'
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

  useEffect(() => {
    if (loading) return;
    if (skipDirty.current) {
      skipDirty.current = false;
      return;
    }
    setDirty(true);
  }, [title, description, visibility, timeLimitMin, questions, loading]);

  const patchQuestion = (qid: string, patch: Partial<QuestionDraft>) =>
    setQuestions((qs) =>
      qs.map((q) => (q.id === qid ? { ...q, ...patch } : q))
    );

  const patchOption = (
    qid: string,
    oid: string,
    patch: Partial<OptionDraft>
  ) =>
    setQuestions((qs) =>
      qs.map((q) =>
        q.id === qid
          ? {
              ...q,
              options: q.options.map((o) =>
                o.id === oid ? { ...o, ...patch } : o
              ),
            }
          : q
      )
    );

  const setCorrect = (qid: string, oid: string) =>
    setQuestions((qs) =>
      qs.map((q) =>
        q.id === qid
          ? {
              ...q,
              options: q.options.map((o) => ({
                ...o,
                is_correct: o.id === oid,
              })),
            }
          : q
      )
    );

  const addQuestion = () => setQuestions((qs) => [...qs, newQuestion()]);
  const removeQuestion = (qid: string) => {
    if (!window.confirm('Delete this question?')) return;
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
      qs.map((q) =>
        q.id === qid ? { ...q, options: [...q.options, newOption()] } : q
      )
    );
  const removeOption = (qid: string, oid: string) =>
    setQuestions((qs) =>
      qs.map((q) =>
        q.id === qid && q.options.length > 2
          ? { ...q, options: q.options.filter((o) => o.id !== oid) }
          : q
      )
    );

  const toggleCollapse = (qid: string) =>
    setCollapsed((c) => ({ ...c, [qid]: !c[qid] }));

  const currentSettings = useCallback(
    (): QuizSettings => ({
      time_limit_seconds:
        timeLimitMin.trim() && Number(timeLimitMin) > 0
          ? Math.round(Number(timeLimitMin) * 60)
          : null,
      results_visibility: visibility,
      require_login: true,
    }),
    [timeLimitMin, visibility]
  );

  const persist = useCallback(async () => {
    await saveQuiz(quizId, {
      title,
      description,
      settings: currentSettings(),
      questions,
    });
  }, [quizId, title, description, currentSettings, questions]);

  const handleSave = async () => {
    setError(null);
    setNotice(null);
    setSaving(true);
    try {
      await persist();
      setDirty(false);
      setNotice('Draft saved.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save.');
    } finally {
      setSaving(false);
    }
  };

  const handlePublishClick = () => {
    setNotice(null);
    const problem = validate(title, questions);
    if (problem) {
      setError(problem);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setError(null);
    setShowPublish(true);
  };

  const doPublish = async () => {
    setError(null);
    setPublishing(true);
    try {
      await persist();
      const newSlug = await publishQuiz(quizId);
      setSlug(newSlug);
      setStatus('published');
      setDirty(false);
      setShowPublish(false);
      setShowShare(true);
      setNotice('Published — your share link is ready.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not publish.');
      setShowPublish(false);
    } finally {
      setPublishing(false);
    }
  };

  const handleClose = async () => {
    if (
      !window.confirm(
        'Close this quiz? Participants will no longer be able to attempt it.'
      )
    ) {
      return;
    }
    setError(null);
    try {
      await closeQuiz(quizId);
      setStatus('closed');
      setNotice('Quiz closed. No new attempts will be accepted.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not close the quiz.');
    }
  };

  const shareUrl = slug
    ? `${typeof window !== 'undefined' ? window.location.origin : ''}/q/${slug}`
    : '';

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

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-16 text-sm text-[var(--text-2)]">
        <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
        <span>Loading quiz…</span>
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-8 max-w-lg"
        style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
      >
        <p className="text-sm font-medium text-[var(--text)]">{loadError}</p>
        <Link
          href="/tools/quiz-maker"
          className="theme-link mt-4 inline-block text-sm font-semibold"
        >
          ← Back to your quizzes
        </Link>
      </div>
    );
  }

  const saveState = saving ? 'saving' : dirty ? 'dirty' : 'saved';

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
          <div className="flex items-start gap-2.5 rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface-2)] p-4 text-sm text-[var(--text-2)]">
            <span className="mt-0.5 shrink-0 text-[var(--accent)]">
              <Link2 className="w-4 h-4" aria-hidden="true" />
            </span>
            <span>
              This quiz is <strong className="text-[var(--text)]">{status}</strong>, so its questions are locked to protect existing responses. Share the link or view results below.
            </span>
          </div>
        )}
        {error && (
          <p
            role="alert"
            className="rounded-xl border-[1.5px] border-[var(--danger)] bg-[var(--danger-soft)] px-4 py-3 text-sm font-medium text-[var(--danger)]"
          >
            {error}
          </p>
        )}
        {notice && (
          <p
            role="status"
            className="rounded-xl border-[1.5px] border-[var(--success)] bg-[var(--success-soft)] px-4 py-3 text-sm font-medium text-[var(--success)]"
          >
            {notice}
          </p>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
        {/* Main builder column */}
        <div className="min-w-0 space-y-5">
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
                  onOptionLabel={(oid, label) =>
                    patchOption(q.id, oid, { label })
                  }
                  onSelectCorrect={(oid) => setCorrect(q.id, oid)}
                  onAddOption={() => addOption(q.id)}
                  onRemoveOption={(oid) => removeOption(q.id, oid)}
                />
              ))}
              <AddQuestionButton onClick={addQuestion} />
            </div>
          )}

          {slug && (
            <Card
              title="Share link"
              subtitle="Anyone signed in can attempt this quiz once."
            >
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  aria-label="Shareable quiz link"
                  value={shareUrl}
                  onFocus={(e) => e.target.select()}
                  className={`${QB_INPUT_CLASS} font-mono text-xs`}
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="editorial-btn-secondary px-4 py-2.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer"
                >
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </Card>
          )}

          <div className="flex items-center border-t border-[var(--border-soft)] pt-4">
            <Link
              href={`/tools/quiz-maker/${quizId}/results`}
              className="theme-link ml-auto inline-flex items-center gap-1.5 text-sm font-semibold"
            >
              View results →
            </Link>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="min-w-0 lg:sticky lg:top-[calc(var(--header-height)+16px)] space-y-5">
          <QuizOverviewCard questions={questions} timeLimitMin={timeLimitMin} />
          <QuizSettingsCard />
          <QuizTipsCard />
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
