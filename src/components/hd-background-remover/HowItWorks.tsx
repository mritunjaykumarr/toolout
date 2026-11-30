"use client";

import { Cpu, Sparkles, Wand2 } from "lucide-react";

const CARDS = [
  {
    icon: Cpu,
    title: "How it works",
    body: "A general-purpose segmentation model (ISNet) runs right on your device to separate people, products, animals, and other subjects from the background — no server, no queue, no watermark.",
  },
  {
    icon: Sparkles,
    title: "Best for",
    body: "Product photos, e-commerce listings, portraits and profile pictures, ID photos, logos, and busy real-world scenes — not just clean studio shots.",
  },
  {
    icon: Wand2,
    title: "Tips for sharp cutouts",
    body: "A higher-resolution photo gives crisper edges. Choose PNG or WebP to keep transparency, or pick a solid colour for a clean studio look.",
  },
];

export default function HowItWorks() {
  return (
    <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
      {CARDS.map((c) => (
        <div
          key={c.title}
          className="p-5 rounded-[18px] bg-[var(--surface)] border-[1.5px] border-[var(--border)]"
          style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
        >
          <c.icon
            className="w-5 h-5 text-[var(--accent)] mb-3"
            aria-hidden="true"
          />
          <h3 className="text-base font-semibold text-[var(--text)] mb-1.5">
            {c.title}
          </h3>
          <p className="text-sm text-[var(--text-2)] leading-relaxed">
            {c.body}
          </p>
        </div>
      ))}
    </div>
  );
}
