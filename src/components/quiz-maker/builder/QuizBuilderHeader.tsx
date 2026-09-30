"use client";

// Sticky builder header: identity (icon + title + subtitle) on the left, the three primary actions
// on the right. Publish is the strongest CTA, Save Draft secondary, Preview tertiary/outlined —
// matching the redesign brief. For published/closed quizzes the draft actions are replaced by the
// Close control. All click handlers are passed in from QuizBuilder (logic is unchanged).

import Link from "next/link";
import { ArrowLeft, Eye, ListChecks, Loader2, Lock, Save, Send } from "lucide-react";
import SaveStatus, { type SaveState } from "./SaveStatus";
import type { QuizStatus } from "@/lib/quiz/types";

const STATUS_STYLE: Record<QuizStatus, string> = {
  draft: "text-[var(--page-muted)] border-[var(--qb-line)]",
  published: "text-[var(--brand)] border-[color-mix(in_srgb,var(--brand)_40%,transparent)]",
  closed: "text-[var(--page-muted)] border-[var(--qb-line)]",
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
  const isDraft = status === "draft";

  return (
    <div className="qb-header px-4 py-3.5 sm:px-5">
      <div className="mb-2">
        <Link
          href="/tools/quiz-maker"
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--page-muted)] transition-colors hover:text-[var(--page-ink)]"
        >
          <ArrowLeft size={14} /> Your quizzes
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="qb-header-icon">
          <ListChecks size={22} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-[22px] font-bold tracking-tight text-[var(--page-ink)] sm:text-[26px]">
              Create MCQ Quiz
            </h1>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${STATUS_STYLE[status]}`}
            >
              {status}
            </span>
          </div>
          <p className="mt-0.5 hidden text-[13px] text-[var(--page-muted)] sm:block">
            Build interactive multiple-choice quizzes for your students, team or audience.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
          {isDraft && <SaveStatus state={saveState} />}
          <button type="button" onClick={onPreview} className="qb-btn qb-btn--ghost">
            <Eye size={15} /> Preview
          </button>
          {isDraft ? (
            <>
              <button type="button" onClick={onSave} disabled={saving} className="qb-btn qb-btn--secondary">
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save draft
              </button>
              <button
                type="button"
                onClick={onPublish}
                disabled={publishing}
                className="qb-btn qb-btn--primary"
              >
                {publishing ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />} Publish quiz
              </button>
            </>
          ) : status === "published" ? (
            <button type="button" onClick={onClose} className="qb-btn qb-btn--ghost">
              <Lock size={15} /> Close quiz
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
