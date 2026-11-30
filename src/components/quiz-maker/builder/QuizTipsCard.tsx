'use client';

import { useEffect, useRef, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { Card } from './primitives';
import { PRO_TIPS } from './constants';

export default function QuizTipsCard() {
  const [i, setI] = useState(0);
  const paused = useRef(false);

  useEffect(() => {
    const reduce = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reduce) return;
    const id = window.setInterval(() => {
      if (!paused.current) setI((v) => (v + 1) % PRO_TIPS.length);
    }, 7000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <Card
      title="Pro tips"
      right={<Lightbulb className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />}
    >
      <div
        onMouseEnter={() => (paused.current = true)}
        onMouseLeave={() => (paused.current = false)}
      >
        <p
          className="min-h-[60px] text-xs leading-relaxed text-[var(--text-2)]"
          aria-live="polite"
        >
          {PRO_TIPS[i]}
        </p>
        <div className="mt-3 flex gap-1.5">
          {PRO_TIPS.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setI(idx)}
              aria-label={`Show tip ${idx + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === i
                  ? 'w-6 bg-[var(--accent)]'
                  : 'w-2 bg-[var(--border-soft)] hover:bg-[var(--border)]'
              }`}
            />
          ))}
        </div>
      </div>
    </Card>
  );
}
