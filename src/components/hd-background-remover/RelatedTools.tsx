"use client";

import { TOOLS } from "@/lib/tools";
import ToolCard from "@/components/ToolCard";

const RELATED_IDS = [
  "image-resizer",
  "passport-photo-maker",
  "exam-photo-resizer",
];

export default function RelatedTools() {
  const items = RELATED_IDS.map((id) => TOOLS.find((t) => t.id === id)).filter(
    (t): t is (typeof TOOLS)[number] => Boolean(t)
  );

  if (items.length === 0) return null;

  return (
    <div className="mt-10">
      <h2
        className="text-2xl font-normal text-[var(--text)] mb-4"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        Related tools
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {items.map((tool) => (
          <ToolCard
            key={tool.id}
            tool={tool}
            variant="compact"
            showFeatureTag={false}
          />
        ))}
      </div>
    </div>
  );
}
