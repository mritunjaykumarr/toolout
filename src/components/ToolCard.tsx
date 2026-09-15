import Link from "next/link";
import { ArrowRight, Sparkles, type LucideIcon } from "lucide-react";
import ToolDemoPreview from "./ToolDemoPreview";

export interface ToolItemData {
  id: string;
  title: string;
  category: "media-files" | "email-outreach" | "career-hiring" | "web-domain" | "code-types" | "crypto-utils" | "transit-travel" | "text-content" | "business-finance";
  categoryLabel: string;
  desc: string;
  path: string;
  icon: LucideIcon;
  tags: string[];
  badge?: "Popular" | "New" | "Featured" | "Updated" | "Trending";
  isTrending?: boolean;
}

const categoryTone: Record<ToolItemData["category"], string> = {
  "media-files": "bg-rose-400/10 text-rose-200 border-rose-300/15",
  "email-outreach": "bg-cyan-400/10 text-cyan-200 border-cyan-300/15",
  "career-hiring": "bg-amber-400/10 text-amber-100 border-amber-300/15",
  "web-domain": "bg-emerald-400/10 text-emerald-100 border-emerald-300/15",
  "code-types": "bg-indigo-400/10 text-indigo-100 border-indigo-300/15",
  "crypto-utils": "bg-sky-400/10 text-sky-100 border-sky-300/15",
  "transit-travel": "bg-orange-400/10 text-orange-100 border-orange-300/15",
  "text-content": "bg-violet-400/10 text-violet-100 border-violet-300/15",
  "business-finance": "bg-orange-400/10 text-orange-100 border-orange-300/15",
};

export default function ToolCard({ tool }: { tool: ToolItemData }) {
  const Icon = tool.icon;

  return (
    <Link href={tool.path} className="tool-card group flex flex-col p-4 no-underline" aria-label={`Open ${tool.title}`}>
      <ToolDemoPreview toolId={tool.id} category={tool.category} />
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${categoryTone[tool.category]}`}><Icon className="h-3 w-3" />{tool.categoryLabel}</span>
        {tool.badge && <span className="inline-flex items-center gap-1 rounded-full bg-sky-200 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-slate-950"><Sparkles className="h-2.5 w-2.5" />{tool.badge}</span>}
      </div>
      <h3 className="mt-3 text-[1rem] font-semibold leading-5 tracking-[-.02em] text-white">{tool.title}</h3>
      <p className="mt-2 line-clamp-2 text-[.78rem] leading-5 text-slate-400">{tool.desc}</p>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-700/60 pt-3.5">
        <div className="flex min-w-0 gap-1.5 overflow-hidden">{tool.tags.slice(0, 2).map((tag) => <span key={tag} className="truncate rounded bg-slate-800 px-1.5 py-1 text-[9px] font-medium text-slate-400">{tag}</span>)}</div>
        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-sky-200 transition-transform group-hover:translate-x-0.5">Open <ArrowRight className="h-3.5 w-3.5" /></span>
      </div>
    </Link>
  );
}
