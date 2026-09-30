"use client";

// Quiz Overview: three stat tiles computed live from the current builder state — no backend
// metrics. Estimated time is a transparent heuristic (~30s reading + 15s/option) surfaced as a
// rough "~N min" so it never masquerades as a hard number.

import { ListChecks, Clock, Award } from "lucide-react";
import { Card } from "./primitives";
import type { QuestionDraft } from "@/lib/quiz/types";

function estimateMinutes(questions: QuestionDraft[]): number {
  const seconds = questions.reduce((acc, q) => acc + 30 + q.options.length * 15, 0);
  return Math.max(1, Math.round(seconds / 60));
}

export default function QuizOverviewCard({
  questions,
  timeLimitMin,
}: {
  questions: QuestionDraft[];
  timeLimitMin: string;
}) {
  const totalMarks = questions.reduce((acc, q) => acc + (Number.isFinite(q.marks) ? q.marks : 0), 0);
  const limit = timeLimitMin.trim() && Number(timeLimitMin) > 0 ? Number(timeLimitMin) : null;
  const time = limit ? `${limit} min` : `~ ${estimateMinutes(questions)} min`;

  const tiles = [
    { icon: <ListChecks size={16} />, value: String(questions.length), label: "Questions" },
    { icon: <Clock size={16} />, value: time, label: limit ? "Time limit" : "Est. time" },
    { icon: <Award size={16} />, value: String(totalMarks), label: "Total marks" },
  ];

  return (
    <Card title="Quiz overview" subtitle="A quick summary of your quiz.">
      <div className="grid grid-cols-3 gap-2.5">
        {tiles.map((t) => (
          <div key={t.label} className="qb-stat">
            <span className="qb-stat-icon">{t.icon}</span>
            <div className="qb-stat-value">{t.value}</div>
            <div className="qb-stat-label">{t.label}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}
