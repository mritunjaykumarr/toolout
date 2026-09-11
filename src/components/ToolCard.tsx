"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import ToolDemoPreview from "./ToolDemoPreview";

export interface ToolItemData {
  id: string;
  title: string;
  category: "media-files" | "email-outreach" | "career-hiring" | "web-domain" | "code-types" | "crypto-utils" | "transit-travel" | "text-content" | "business-finance";
  categoryLabel: string;
  desc: string;
  path: string;
  icon: any;
  tags: string[];
  badge?: "Popular" | "New" | "Featured" | "Updated" | "Trending";
  isTrending?: boolean;
}

const CATEGORY_STYLES: Record<string, {
  glowClass: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  iconBg: string;
  iconColor: string;
}> = {
  "text-content": {
    glowClass: "cat-glow-pdf",
    badgeBg: "bg-purple-500/10",
    badgeText: "text-purple-300",
    badgeBorder: "border-purple-500/20",
    iconBg: "bg-purple-500/15",
    iconColor: "text-purple-400",
  },
  "business-finance": {
    glowClass: "cat-glow-career",
    badgeBg: "bg-amber-500/10",
    badgeText: "text-amber-300",
    badgeBorder: "border-amber-500/20",
    iconBg: "bg-amber-500/15",
    iconColor: "text-amber-400",
  },
  "media-files": {
    glowClass: "cat-glow-pdf",
    badgeBg: "bg-rose-500/10",
    badgeText: "text-rose-300",
    badgeBorder: "border-rose-500/20",
    iconBg: "bg-rose-500/15",
    iconColor: "text-rose-400",
  },
  "email-outreach": {
    glowClass: "cat-glow-email",
    badgeBg: "bg-cyan-500/10",
    badgeText: "text-cyan-300",
    badgeBorder: "border-cyan-500/20",
    iconBg: "bg-cyan-500/15",
    iconColor: "text-cyan-400",
  },
  "career-hiring": {
    glowClass: "cat-glow-career",
    badgeBg: "bg-amber-500/10",
    badgeText: "text-amber-300",
    badgeBorder: "border-amber-500/20",
    iconBg: "bg-amber-500/15",
    iconColor: "text-amber-400",
  },
  "web-domain": {
    glowClass: "cat-glow-web",
    badgeBg: "bg-emerald-500/10",
    badgeText: "text-emerald-300",
    badgeBorder: "border-emerald-500/20",
    iconBg: "bg-emerald-500/15",
    iconColor: "text-emerald-400",
  },
  "code-types": {
    glowClass: "cat-glow-code",
    badgeBg: "bg-indigo-500/10",
    badgeText: "text-indigo-300",
    badgeBorder: "border-indigo-500/20",
    iconBg: "bg-indigo-500/15",
    iconColor: "text-indigo-400",
  },
  "crypto-utils": {
    glowClass: "cat-glow-crypto",
    badgeBg: "bg-sky-500/10",
    badgeText: "text-sky-300",
    badgeBorder: "border-sky-500/20",
    iconBg: "bg-sky-500/15",
    iconColor: "text-sky-400",
  },
  "transit-travel": {
    glowClass: "cat-glow-transit",
    badgeBg: "bg-orange-500/10",
    badgeText: "text-orange-300",
    badgeBorder: "border-orange-500/20",
    iconBg: "bg-orange-500/15",
    iconColor: "text-orange-400",
  },
};

export default function ToolCard({ tool }: { tool: ToolItemData }) {
  const Icon = tool.icon;
  const style = CATEGORY_STYLES[tool.category] || CATEGORY_STYLES["media-files"];

  return (
    <Link
      href={tool.path}
      className={`tool-card group flex flex-col justify-between p-4 sm:p-5 text-decoration-none ${style.glowClass}`}
    >
      <div>
        {/* Top: Demo Visual Preview Area */}
        <div className="mb-4">
          <ToolDemoPreview toolId={tool.id} category={tool.category} />
        </div>

        {/* Category & Status Badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-lg ${style.iconBg} flex items-center justify-center ${style.iconColor} shrink-0`}>
              <Icon className="w-3.5 h-3.5" />
            </div>
            <span className={`text-[11px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-full border ${style.badgeBg} ${style.badgeText} ${style.badgeBorder}`}>
              {tool.categoryLabel}
            </span>
          </div>

          {tool.badge && (
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shadow-xs ${
                tool.badge === "Trending"
                  ? "bg-gradient-to-r from-amber-400 via-rose-400 to-emerald-400 text-black shadow-amber-500/20 font-black"
                  : "bg-white text-black"
              }`}
            >
              <Sparkles className="w-2.5 h-2.5 fill-current" />
              {tool.badge}
            </span>
          )}
        </div>

        {/* Tool Title */}
        <h3 className="text-base font-bold text-white tracking-tight mb-2 group-hover:text-zinc-100 transition-colors line-clamp-1">
          {tool.title}
        </h3>

        {/* Tool Description */}
        <p className="text-xs text-zinc-400 leading-relaxed mb-4 line-clamp-2">
          {tool.desc}
        </p>
      </div>

      {/* Bottom CTA Row */}
      <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5 overflow-hidden">
          {tool.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="text-[10px] text-zinc-500 font-mono">
              #{tag}
            </span>
          ))}
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-white group-hover:translate-x-1 transition-transform">
          <span>Open Tool</span>
          <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white" />
        </div>
      </div>
    </Link>
  );
}
