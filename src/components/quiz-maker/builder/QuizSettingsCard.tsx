"use client";

// Quiz Settings: only controls the schema actually supports. Right now that is "require login",
// which the data layer hardwires to true (settings.require_login, v1 always true). It is shown as
// an on, locked toggle with an honest explanation rather than a fake switch. Shuffle questions /
// shuffle options are deliberately NOT shown — there is no schema field or grading support for
// them, and the brief says not to invent database fields for visual effect.

import { Lock } from "lucide-react";
import { Card, Toggle } from "./primitives";

export default function QuizSettingsCard() {
  return (
    <Card title="Quiz settings" subtitle="Additional preferences for your quiz.">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[14px] font-medium text-[var(--page-ink)]">
            Require login
            <Lock size={12} className="text-[var(--page-muted)]" />
          </div>
          <p className="mt-0.5 text-[12px] leading-relaxed text-[var(--page-muted)]">
            Participants must sign in before attempting, so each person can submit once. Always on in
            this version.
          </p>
        </div>
        <Toggle on disabled label="Require login (always on)" />
      </div>
    </Card>
  );
}
