'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  Eye,
  ListChecks,
  Loader2,
  Lock,
  Save,
  Send,
} from 'lucide-react';
import SaveStatus, { type SaveState } from './SaveStatus';
import type { QuizStatus } from '@/lib/quiz/types';

const STATUS_STYLE: Record<QuizStatus, string> = {
  draft:
    'bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--border-soft)]',
  published:
    'bg-[var(--success-soft)] text-[var(--success)] border-[var(--success)]/30',
  closed:
    'bg-[var(--surface-2)] text-[var(--text)] border-[var(--border)]',
};

export default function QuizBuilderHeader({
  status,
  saving,
  publishing,
  saveState,
  onPreview,
  onSave,
  onPublish,
  onClose,
}: {
  status: QuizStatus;
  saving: boolean;
  publishing: boolean;
  saveState: SaveState;
  onPreview: () => void;
  onSave: () => void;
  onPublish: () => void;
  onClose: () => void;
}) {
  const isDraft = status === 'draft';

  return (
    <div
      className="sticky top-[calc(var(--header-height)+8px)] z-30 rounded-[18px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 sm:px-5"
      style={{ boxShadow: '5px 5px 0 var(--shadow-hard)' }}
    >
      <div className="mb-2.5">
        <Link
          href="/tools/quiz-maker"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-2)] transition-colors hover:text-[var(--accent)] no-underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Your quizzes</span>
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div
          className="w-11 h-11 rounded-xl bg-[var(--art-marigold)] border-[1.5px] border-[var(--border)] text-[var(--text)] flex items-center justify-center shrink-0"
          style={{ boxShadow: '2px 2px 0 var(--shadow-hard)' }}
          aria-hidden="true"
        >
          <ListChecks className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1
              className="truncate text-2xl sm:text-3xl font-normal tracking-tight text-[var(--text)]"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              Create MCQ Quiz
            </h1>
            <span
              className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLE[status]}`}
            >
              {status}
            </span>
          </div>
          <p className="mt-0.5 hidden text-xs text-[var(--text-2)] sm:block">
            Build interactive multiple-choice quizzes for your students, team, or audience.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
          {isDraft && <SaveStatus state={saveState} />}
          <button
            type="button"
            onClick={onPreview}
            className="editorial-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            <Eye className="w-4 h-4" aria-hidden="true" />
            <span>Preview</span>
          </button>
          {isDraft ? (
            <>
              <button
                type="button"
                onClick={onSave}
                disabled={saving}
                className="editorial-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="w-4 h-4" aria-hidden="true" />
                )}
                <span>Save draft</span>
              </button>
              <button
                type="button"
                onClick={onPublish}
                disabled={publishing}
                className="editorial-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                {publishing ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="w-4 h-4" aria-hidden="true" />
                )}
                <span>Publish quiz</span>
              </button>
            </>
          ) : status === 'published' ? (
            <button
              type="button"
              onClick={onClose}
              className="editorial-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Close quiz</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
