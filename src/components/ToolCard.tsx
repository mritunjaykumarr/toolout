"use client";
import Link from "next/link";
import { ArrowUpRight, Bookmark, type LucideIcon } from "lucide-react";
import { m, useReducedMotion } from "framer-motion";
import { useToolbox } from "./ToolPreferences";

export interface ToolItemData {
  id: string;
  title: string;
  category: "media-files" | "email-outreach" | "career-hiring" | "web-domain" | "code-types" | "crypto-utils" | "transit-travel" | "text-content" | "business-finance" | "education";
  categoryLabel: string;
  desc: string;
  path: string;
  icon: LucideIcon;
  tags: string[];
  badge?: "Popular" | "New" | "Featured" | "Updated" | "Trending";
  isTrending?: boolean;
}

export default function ToolCard({ tool }: { tool: ToolItemData }) {
  const Icon = tool.icon;
  const { saved, toggleSaved } = useToolbox();
  const reduced = useReducedMotion();
  const isSaved = saved.includes(tool.id);
  return (
    <m.article initial={false} whileHover={reduced ? undefined : { y: -4 }} className="directory-card" data-category={tool.category}>
      <div className="directory-card-top"><span className="tool-icon"><Icon size={22} strokeWidth={1.7} /></span><button type="button" className={`save-tool ${isSaved ? "is-saved" : ""}`} onClick={() => toggleSaved(tool.id)} aria-pressed={isSaved} aria-label={`${isSaved ? "Unsave" : "Save"} ${tool.title}`}><Bookmark size={17} fill={isSaved ? "currentColor" : "none"} /></button></div>
      <Link href={tool.path} prefetch={false} className="directory-card-link"><h3>{tool.title}</h3><p>{tool.desc}</p><div className="directory-card-bottom"><span>{tool.categoryLabel}</span><span>Open tool <ArrowUpRight size={15} /></span></div></Link>
    </m.article>
  );
}
