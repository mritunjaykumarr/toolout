"use client";

// Static "how it works / best for / tips" cards — ported verbatim from the
// original tool so the dark chrome and copy are unchanged.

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
    <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
      {CARDS.map((c) => (
        <div key={c.title} className="p-5 rounded-2xl bg-[#0a0a0a] border border-white/10">
          <c.icon className="w-5 h-5 text-zinc-400 mb-3" />
          <h3 className="text-sm font-semibold text-white mb-1.5">{c.title}</h3>
          <p className="text-xs text-zinc-400 leading-relaxed">{c.body}</p>
        </div>
      ))}
    </div>
  );
}
