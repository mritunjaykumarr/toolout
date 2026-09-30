"use client";

// Publish confirmation. Presentational only — the actual publish (validate → save → publishQuiz)
// stays in QuizBuilder and runs on confirm. Shows a real summary computed from current state.

import { Loader2, Send } from "lucide-react";
import { Modal } from "./primitives";
import type { QuestionDraft } from "@/lib/quiz/types";

export default function PublishQuizModal({
  open,
  publishing,
  questions,
  timeLimitMin,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  publishing: boolean;
  questions: QuestionDraft[];
  timeLimitMin: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const totalMarks = questions.reduce((acc, q) => acc + (Number.isFinite(q.marks) ? q.marks : 0), 0);
  const limit = timeLimitMin.trim() && Number(timeLimitMin) > 0 ? Number(timeLimitMin) : null;

  const rows = [
    { label: "Questions", value: String(questions.length) },
    { label: "Total marks", value: String(totalMarks) },
    { label: "Time limit", value: limit ? `${limit} min` : "Untimed" },
  ];

  return (
    <Modal
      open={open}
      onClose={onCancel}
      title="Publish quiz?"
      footer={
        <>
          <button type="button" onClick={onCancel} className="qb-btn qb-btn--ghost" disabled={publishing}>
            Cancel
          </button>
          <button type="button" onClick={onConfirm} className="qb-btn qb-btn--primary" disabled={publishing}>
            {publishing ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />} Publish quiz
          </button>
        </>
      }
    >
      <p className="text-[14px] leading-relaxed text-[var(--page-muted)]">
        Once published, anyone with the link can attempt this quiz. Questions are locked afterwards to
        protect responses — you can still close the quiz or view results.
      </p>
      <dl className="mt-4 divide-y divide-[var(--qb-line)] rounded-xl border border-[var(--qb-line)] bg-[var(--qb-surface-2)]">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between px-4 py-2.5">
            <dt className="text-[13px] text-[var(--page-muted)]">{r.label}</dt>
            <dd className="text-[14px] font-semibold text-[var(--page-ink)]">{r.value}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}
