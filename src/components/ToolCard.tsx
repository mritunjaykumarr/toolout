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

  // Derive badge text matching the screenshot ("Most used", "New")
  const badgeText = tool.id === "exam-photo-resizer" || tool.badge === "Trending"
    ? "Most used"
    : tool.id === "doc-to-pdf" || tool.badge === "New"
    ? "New"
    : tool.badge === "Popular"
    ? undefined // In the screenshot, passport and age calc don't show badge to keep it clean
    : undefined;

  return (
    <m.article
      initial={false}
      whileHover={reduced ? undefined : { y: -4 }}
      className="directory-card"
      data-category={tool.category}
      data-tool-id={tool.id}
    >
      <div className="directory-card-top">
        <div className="directory-card-top-left">
          <span className="tool-icon">
            <Icon size={20} strokeWidth={1.8} />
          </span>
          {badgeText && <span className="tool-badge">{badgeText}</span>}
        </div>
        <button
          type="button"
          className={`save-tool ${isSaved ? "is-saved" : ""}`}
          onClick={() => toggleSaved(tool.id)}
          aria-pressed={isSaved}
          aria-label={`${isSaved ? "Unsave" : "Save"} ${tool.title}`}
        >
          <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} />
        </button>
      </div>
      <Link href={tool.path} prefetch={false} className="directory-card-link">
        <h3>{tool.title}</h3>
        <p>{tool.desc}</p>
        <div className="directory-card-bottom">
          <span className="tool-tag">{tool.categoryLabel}</span>
          <span className="tool-action">
            Open tool <ArrowUpRight size={14} />
          </span>
        </div>
      </Link>
    </m.article>
  );
}
