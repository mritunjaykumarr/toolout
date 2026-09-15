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
  "media-files": "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-400/10 dark:text-rose-200 dark:border-rose-300/15",
  "email-outreach": "bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-400/10 dark:text-cyan-200 dark:border-cyan-300/15",
  "career-hiring": "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-400/10 dark:text-amber-100 dark:border-amber-300/15",
  "web-domain": "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-400/10 dark:text-emerald-100 dark:border-emerald-300/15",
  "code-types": "bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-400/10 dark:text-indigo-100 dark:border-indigo-300/15",
  "crypto-utils": "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-400/10 dark:text-sky-100 dark:border-sky-300/15",
  "transit-travel": "bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-400/10 dark:text-orange-100 dark:border-orange-300/15",
  "text-content": "bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-400/10 dark:text-violet-100 dark:border-violet-300/15",
  "business-finance": "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-400/10 dark:text-amber-100 dark:border-amber-300/15",
};

export default function ToolCard({ tool }: { tool: ToolItemData }) {
  const Icon = tool.icon;

  return (
    <Link href={tool.path} className="tool-card group flex flex-col p-4 no-underline" aria-label={`Open ${tool.title}`}>
      <ToolDemoPreview toolId={tool.id} category={tool.category} />
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${categoryTone[tool.category]}`}><Icon className="h-3 w-3" />{tool.categoryLabel}</span>
        {tool.badge && <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 text-sky-900 border border-sky-200 dark:border-transparent dark:bg-sky-200 dark:text-slate-950 px-2 py-1 text-[9px] font-bold uppercase tracking-wide"><Sparkles className="h-2.5 w-2.5" />{tool.badge}</span>}
      </div>
      <h3 className="mt-3 text-[1rem] font-semibold leading-5 tracking-[-.02em] text-white">{tool.title}</h3>
      <p className="mt-2 line-clamp-2 text-[.78rem] leading-5 text-slate-400">{tool.desc}</p>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-700/60 pt-3.5">
        <div className="flex min-w-0 gap-1.5 overflow-hidden">{tool.tags.slice(0, 2).map((tag) => <span key={tag} className="truncate rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-transparent px-1.5 py-1 text-[9px] font-semibold text-slate-700 dark:text-slate-400">{tag}</span>)}</div>
        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-200 transition-transform group-hover:translate-x-0.5">Open <ArrowRight className="h-3.5 w-3.5" /></span>
      </div>
    </Link>
  );
}
