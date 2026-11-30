'use client';

import { Lock } from 'lucide-react';
import { Card, Toggle } from './primitives';

export default function QuizSettingsCard() {
  return (
    <Card
      title="Quiz settings"
      subtitle="Additional preferences for your quiz."
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text)]">
            <span>Require login</span>
            <Lock className="w-3.5 h-3.5 text-[var(--text-2)]" aria-hidden="true" />
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-2)]">
            Participants must sign in before attempting, so each person can submit once. Always on in this version.
          </p>
        </div>
        <Toggle on disabled label="Require login (always on)" />
      </div>
    </Card>
  );
}
