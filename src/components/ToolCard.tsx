'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Bookmark, type LucideIcon } from 'lucide-react';
import { m, useReducedMotion } from 'framer-motion';
import { useToolbox } from './ToolPreferences';
import ToolCardArt from './tool-card/ToolCardArt';

export interface ToolItemData {
  id: string;
  title: string;
  category:
    | 'media-files'
    | 'email-outreach'
    | 'career-hiring'
    | 'web-domain'
    | 'code-types'
    | 'crypto-utils'
    | 'transit-travel'
    | 'text-content'
    | 'business-finance'
    | 'education';
  categoryLabel: string;
  desc: string;
  path: string;
  icon: LucideIcon;
  tags: string[];
  badge?: 'Popular' | 'New' | 'Featured' | 'Updated' | 'Trending';
  isTrending?: boolean;
}

export default function ToolCard({ tool }: { tool: ToolItemData }) {
  const { saved, toggleSaved } = useToolbox();
  const reduced = useReducedMotion();
  const isSaved = saved.includes(tool.id);

  // Reference artboard tag rule: small ink rectangle (radius 6), max 2 cards on whole page
  const badgeText =
    tool.id === 'exam-photo-resizer'
      ? 'Most used'
      : tool.id === 'doc-to-pdf'
      ? 'New'
      : undefined;

  return (
    <m.article
      initial={false}
      whileHover={reduced ? undefined : { y: -2 }}
      className="editorial-tool-card group"
      data-category={tool.category}
      data-tool-id={tool.id}
    >
      {/* 1. Illustration Area: full-bleed across the top, height 130px, 1.5px bottom border */}
      <div className="tool-card-illustration-wrapper relative">
        <Link
          href={tool.path}
          prefetch={false}
          className="block w-full h-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-inset"
          tabIndex={-1}
          aria-hidden="true"
        >
          <ToolCardArt toolId={tool.id} title={tool.title} />
        </Link>

        {/* Optional small ink tag top-left over art (radius 6, uppercase 10.5px) */}
        {badgeText && (
          <span className="editorial-art-tag absolute top-3 left-3 pointer-events-none">
            {badgeText}
          </span>
        )}

        {/* Bookmark icon top right over art */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleSaved(tool.id);
          }}
          aria-pressed={isSaved}
          aria-label={`${isSaved ? 'Unsave' : 'Save'} ${tool.title}`}
          className={`editorial-bookmark-btn ${isSaved ? 'is-saved' : ''} absolute top-2.5 right-2.5`}
        >
          <Bookmark
            size={16}
            strokeWidth={1.8}
            fill={isSaved ? 'currentColor' : 'none'}
          />
        </button>
      </div>

      {/* 2. Body: title, description, hairline divider, and footer row */}
      <Link
        href={tool.path}
        prefetch={false}
        className="editorial-tool-link flex-1 flex flex-col p-[14px_18px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2 rounded-b-[18px]"
      >
        <h3 className="editorial-tool-title text-[16.5px] font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors leading-[1.3] line-clamp-2 mb-1.5">
          {tool.title}
        </h3>
        <p className="editorial-tool-desc text-[13px] text-[var(--text-2)] leading-relaxed line-clamp-2 mb-3.5 flex-1">
          {tool.desc}
        </p>

        {/* Hairline divider */}
        <div className="editorial-hairline w-full h-[1px] bg-[var(--border-soft)] mb-3" />

        {/* Footer row: category (left, --text-3 12.5px) and "Open tool ↗" (right, 600, --text) */}
        <div className="editorial-card-bottom flex items-center justify-between text-xs mt-auto">
          <span className="editorial-card-category text-[12.5px] text-[var(--text-3)] font-medium">
            {tool.categoryLabel}
          </span>
          <span className="editorial-card-cta inline-flex items-center gap-1 font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
            <span>Open tool</span>
            <ArrowUpRight size={13.5} strokeWidth={2} />
          </span>
        </div>
      </Link>
    </m.article>
  );
}
