"use client";

// Pro Tips: a small contextual help card that gently rotates through a few static writing tips.
// Purely decorative help text — no data, no network. Rotation pauses for reduced-motion users and
// can be stepped manually via the dots.

import { useEffect, useRef, useState } from "react";
import { Lightbulb } from "lucide-react";
import { Card } from "./primitives";
import { PRO_TIPS } from "./constants";

export default function QuizTipsCard() {
  const [i, setI] = useState(0);
  const paused = useRef(false);

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const id = window.setInterval(() => {
      if (!paused.current) setI((v) => (v + 1) % PRO_TIPS.length);
    }, 7000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <Card
      title="Pro tips"
      className="qb-card--hover"
      right={<Lightbulb size={17} className="text-[var(--brand)]" />}
    >
      <div
        onMouseEnter={() => (paused.current = true)}
        onMouseLeave={() => (paused.current = false)}
      >
        <p className="min-h-[60px] text-[13px] leading-relaxed text-[var(--page-muted)]" aria-live="polite">
          {PRO_TIPS[i]}
        </p>
        <div className="mt-3 flex gap-1.5">
          {PRO_TIPS.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setI(idx)}
              aria-label={`Show tip ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === i ? "w-5 bg-[var(--brand)]" : "w-1.5 bg-[var(--qb-line-strong)]"
              }`}
            />
          ))}
        </div>
      </div>
    </Card>
  );
}
