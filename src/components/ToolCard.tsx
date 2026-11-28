'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Bookmark, type LucideIcon } from 'lucide-react';
import { useToolbox } from './ToolPreferences';
import ToolCardArt from './tool-card/ToolCardArt';
import type { ToolIllustrationConfig } from './tool-card/types';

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
  illustration?: ToolIllustrationConfig;
  badge?: 'Popular' | 'New' | 'Featured' | 'Updated' | 'Trending';
  isTrending?: boolean;
}

export default function ToolCard({
  tool,
  showFeatureTag = true,
  variant = 'default',
}: {
  tool: ToolItemData;
  showFeatureTag?: boolean;
  variant?: 'default' | 'compact';
}) {
  const { saved, toggleSaved } = useToolbox();
  const isSaved = saved.includes(tool.id);

  if (variant === 'compact') {
    const bgToken = tool.illustration?.bgToken || 'sand';
    const Icon = tool.icon;
    return (
      <article
        className="editorial-tool-card--compact group relative min-w-0 flex flex-col"
        data-category={tool.category}
        data-tool-id={tool.id}
      >
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleSaved(tool.id);
          }}
          aria-pressed={isSaved}
          aria-label={`${isSaved ? 'Unsave' : 'Save'} ${tool.title}`}
          className={`editorial-bookmark-btn ${isSaved ? 'is-saved' : ''} absolute top-3.5 right-3.5`}
        >
          <Bookmark
            size={15}
            strokeWidth={1.8}
            fill={isSaved ? 'currentColor' : 'none'}
          />
        </button>

        <Link
          href={tool.path}
          prefetch={false}
          className="editorial-tool-link flex flex-col flex-1 min-w-0 p-5 outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2 rounded-[18px]"
        >
          <div className="flex items-center gap-3 pr-9 mb-3 min-w-0">
            <div
              className="w-10 h-10 rounded-[10px] border-[1.5px] border-[var(--border)] flex items-center justify-center shrink-0 text-[var(--text)]"
              style={{
                backgroundColor: `var(--art-${bgToken})`,
                boxShadow: '2px 2px 0 var(--shadow-hard)',
              }}
              aria-hidden="true"
            >
              <Icon size={18} strokeWidth={1.9} />
            </div>
            <span className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--text-3)] truncate">
              {tool.categoryLabel}
            </span>
          </div>

          <h3 className="text-base font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors leading-snug line-clamp-1 mb-1.5">
            {tool.title}
          </h3>
          <p className="text-[13.5px] text-[var(--text-2)] leading-relaxed line-clamp-2 mb-4 flex-1">
            {tool.desc}
          </p>

          <div className="w-full h-[1px] bg-[var(--border-soft)] mb-3" />

          <div className="flex items-center justify-between gap-2 text-xs mt-auto min-w-0">
            <span className="font-mono text-xs text-[var(--text-3)] truncate">
              {tool.tags?.[0] || tool.categoryLabel}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors shrink-0">
              <span>Open tool</span>
              <ArrowUpRight size={14} strokeWidth={2} />
            </span>
          </div>
        </Link>
      </article>
    );
  }

  // Reference artboard tag rule: small ink rectangle (radius 6), max 2 cards on page
  const badgeText = showFeatureTag
    ? tool.id === 'exam-photo-resizer'
      ? 'Most used'
      : tool.id === 'doc-to-pdf'
      ? 'New'
      : undefined
    : undefined;

  return (
    <article
      className="editorial-tool-card group relative min-w-0"
      data-category={tool.category}
      data-tool-id={tool.id}
    >
      {/* Optional small ink tag top-left (sibling to link, never inside SVG box) */}
      {badgeText && (
        <span className="editorial-art-tag absolute top-2.5 left-2.5 pointer-events-none">
          {badgeText}
        </span>
      )}

      {/* Bookmark toggle stays a separate accessible button */}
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
          size={15}
          strokeWidth={1.8}
          fill={isSaved ? 'currentColor' : 'none'}
        />
      </button>

      {/* Single interactive Link covering the entire card */}
      <Link
        href={tool.path}
        prefetch={false}
        className="editorial-tool-link flex flex-col flex-1 min-w-0 outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2 rounded-[18px]"
      >
        <ToolCardArt
          toolId={tool.id}
          title={tool.title}
          illustration={tool.illustration}
        />

        <div className="flex flex-col flex-1 min-w-0 p-[14px_18px]">
          <h3 className="editorial-tool-title text-[16.5px] font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors leading-[1.3] line-clamp-2 break-words mb-1.5">
            {tool.title}
          </h3>
          <p className="editorial-tool-desc text-[13px] text-[var(--text-2)] leading-relaxed line-clamp-2 break-words mb-3.5 flex-1">
            {tool.desc}
          </p>

          {/* Hairline divider */}
          <div className="editorial-hairline w-full h-[1px] bg-[var(--border-soft)] mb-3" />

          {/* Footer row: category left, Open tool right */}
          <div className="editorial-card-bottom flex items-center justify-between gap-2 text-xs mt-auto min-w-0">
            <span className="editorial-card-category text-[12.5px] text-[var(--text-3)] font-medium truncate">
              {tool.categoryLabel}
            </span>
            <span className="editorial-card-cta inline-flex items-center gap-1 font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors shrink-0">
              <span>Open tool</span>
              <ArrowUpRight size={13.5} strokeWidth={2} />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
