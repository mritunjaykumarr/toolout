"use client";

// Related-tools grid — ported verbatim from the original tool.

import Link from "next/link";
import { ArrowRight } from "lucide-react";

const RELATED = [
  {
    href: "/tools/image-resizer",
    title: "Image Compressor",
    desc: "Resize and compress images locally.",
  },
  {
    href: "/tools/passport-photo-maker",
    title: "Passport Photo Grid",
    desc: "Print-ready passport photo sheets.",
  },
  {
    href: "/tools/exam-photo-resizer",
    title: "Exam Photo Resizer",
    desc: "Photo & signature to exact KB size.",
  },
];

export default function RelatedTools() {
  return (
    <div className="mt-10">
      <h2 className="text-sm font-semibold text-white mb-4">Related tools</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {RELATED.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="group p-4 rounded-xl bg-[#0a0a0a] border border-white/10 hover:border-white/25 transition-colors"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-white">{t.title}</span>
              <ArrowRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white transition-colors" />
            </div>
            <span className="text-xs text-zinc-400">{t.desc}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
