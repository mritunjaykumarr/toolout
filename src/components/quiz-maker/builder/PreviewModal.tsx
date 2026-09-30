"use client";

// Participant-style preview built entirely from the current local draft — no network call, no new
// query, and crucially it never renders which option is_correct, so it mirrors what a participant
// sees without leaking answers. It does not create a submission or consume the creator's one
// allowed attempt (unlike opening /q/<slug>). Selections here are throwaway local state.

import { useState } from "react";
import { Clock, ListChecks, Play } from "lucide-react";
import { Modal } from "./primitives";
import type { QuestionDraft } from "@/lib/quiz/types";

export default function PreviewModal({
  open,
  onClose,
  title,
  description,
  questions,
  timeLimitMin,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  questions: QuestionDraft[];
  timeLimitMin: string;
}) {
  const [started, setStarted] = useState(false);
  const [picks, setPicks] = useState<Record<string, string>>({});

  const totalMarks = questions.reduce((acc, q) => acc + (Number.isFinite(q.marks) ? q.marks : 0), 0);
  const limit = timeLimitMin.trim() && Number(timeLimitMin) > 0 ? Number(timeLimitMin) : null;

  const close = () => {
    onClose();
    // Reset for the next open.
    setStarted(false);
    setPicks({});
  };

  return (
    <Modal open={open} onClose={close} title="Preview" wide>
      <div className="mb-4 rounded-lg border border-[color-mix(in_srgb,var(--brand)_30%,transparent)] bg-[color-mix(in_srgb,var(--brand)_10%,transparent)] px-3.5 py-2 text-[12px] font-medium text-[var(--brand)]">
        Preview only — nothing is submitted and this doesn&apos;t use up an attempt.
      </div>

      {!started ? (
        <div className="text-center">
          <h3 className="text-[20px] font-bold text-[var(--page-ink)]">{title.trim() || "Untitled quiz"}</h3>
          {description.trim() && (
            <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-[var(--page-muted)]">
              {description}
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-[13px] text-[var(--page-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <ListChecks size={15} /> {questions.length} {questions.length === 1 ? "question" : "questions"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={15} /> {limit ? `${limit} min` : "Untimed"}
            </span>
            <span>{totalMarks} {totalMarks === 1 ? "mark" : "marks"}</span>
          </div>
          <button
            type="button"
            onClick={() => setStarted(true)}
            disabled={questions.length === 0}
            className="qb-btn qb-btn--primary mx-auto mt-6"
          >
            <Play size={15} /> Start quiz
          </button>
          {questions.length === 0 && (
            <p className="mt-3 text-[12px] text-[var(--page-muted)]">Add a question to preview the flow.</p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q, i) => (
            <div key={q.id} className="rounded-xl border border-[var(--qb-line)] bg-[var(--qb-surface-2)] p-4">
              <div className="flex items-baseline justify-between gap-3">
                <h4 className="text-[15px] font-semibold text-[var(--page-ink)]">
                  {i + 1}. {q.prompt.trim() || "Untitled question"}
                </h4>
                <span className="shrink-0 text-[12px] text-[var(--page-muted)]">
                  {q.marks} {q.marks === 1 ? "mark" : "marks"}
                </span>
              </div>
              <div className="mt-3 space-y-2">
                {q.options.map((o) => {
                  const selected = picks[q.id] === o.id;
                  return (
                    <label
                      key={o.id}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-[14px] transition-colors ${
                        selected
                          ? "border-[var(--brand)] bg-[color-mix(in_srgb,var(--brand)_8%,transparent)] text-[var(--page-ink)]"
                          : "border-[var(--qb-line)] text-[var(--page-ink)] hover:border-[var(--qb-line-strong)]"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`preview-${q.id}`}
                        checked={selected}
                        onChange={() => setPicks((p) => ({ ...p, [q.id]: o.id }))}
                        className="h-4 w-4 accent-[var(--brand)]"
                      />
                      {o.label.trim() || "Empty option"}
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
          <button type="button" onClick={() => setStarted(false)} className="qb-btn qb-btn--ghost">
            ← Back to intro
          </button>
        </div>
      )}
    </Modal>
  );
}
