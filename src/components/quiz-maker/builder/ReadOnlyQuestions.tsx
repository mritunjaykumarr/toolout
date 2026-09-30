"use client";

// Locked question view for published/closed quizzes. Same behavior as before — structural editing
// is disabled once live to protect submissions — restyled to match the new cards. This is a
// creator-only view, so it may reveal the correct option (azure check), unlike the participant path.

import { Check } from "lucide-react";
import type { QuestionDraft } from "@/lib/quiz/types";
export default function ReadOnlyQuestions({ questions }: { questions: QuestionDraft[] }) {
  return (
    <div className="space-y-3">
      {questions.map((q, i) => (
        <div key={q.id} className="qb-card p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-[15px] font-semibold text-[var(--page-ink)]">
              {i + 1}. {q.prompt}
            </h3>
            <span className="shrink-0 text-[12px] text-[var(--page-muted)]">
              {q.marks} {q.marks === 1 ? "mark" : "marks"}
            </span>
          </div>
          <ul className="mt-3 space-y-1.5">
            {q.options.map((o) => (
              <li
                key={o.id}
                className={`flex items-center gap-2 text-[14px] ${
                  o.is_correct ? "font-medium text-[var(--brand)]" : "text-[var(--page-muted)]"
                }`}
              >
                {o.is_correct ? <Check size={15} /> : <span className="inline-block h-[15px] w-[15px]" />}
                {o.label}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
