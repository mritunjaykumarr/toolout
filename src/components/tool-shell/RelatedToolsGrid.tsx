'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { TOOLS } from '@/lib/tools';
import ToolCard from '../ToolCard';

export interface RelatedTool {
  id?: string;
  name: string;
  description: string;
  href: string;
  category: string;
  badge?: string;
}

export interface RelatedToolsGridProps {
  tools?: RelatedTool[];
  toolIds?: string[];
  title?: string;
  subtitle?: string;
}

export function RelatedToolsGrid({
  tools = [],
  toolIds,
  title = 'Related Tools You May Need',
  subtitle = 'Focused utilities from the same workflow family',
}: RelatedToolsGridProps) {
  const resolvedItems: { toolObj?: (typeof TOOLS)[number]; fallback?: RelatedTool }[] = [];

  if (toolIds && toolIds.length > 0) {
    for (const id of toolIds) {
      const found = TOOLS.find((t) => t.id === id || t.path === id);
      if (found) resolvedItems.push({ toolObj: found });
    }
  } else {
    for (const t of tools) {
      const cleanHref = t.href.split('?')[0];
      const found = TOOLS.find(
        (item) => item.id === t.id || item.path === t.href || item.path.split('?')[0] === cleanHref
      );
      if (found) {
        resolvedItems.push({ toolObj: found });
      } else {
        resolvedItems.push({ fallback: t });
      }
    }
  }

  if (resolvedItems.length === 0) return null;

  return (
    <section
      className="w-full mt-12 sm:mt-16 pt-10 border-t border-[var(--border-soft)]"
      aria-label={title}
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] mb-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            Continue workflow
          </span>
          <h2
            className="text-2xl sm:text-3xl font-normal text-[var(--text)]"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-[var(--text-2)] mt-1">{subtitle}</p>
          )}
        </div>
        <Link
          href="/tools"
          className="theme-link text-sm font-semibold inline-flex items-center gap-1"
        >
          <span>Browse all 33 tools</span>
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {resolvedItems.map((entry, idx) => {
          if (entry.toolObj) {
            return (
              <ToolCard
                key={entry.toolObj.id}
                tool={entry.toolObj}
                variant="compact"
                showFeatureTag={false}
              />
            );
          }
          const t = entry.fallback!;
          return (
            <Link
              key={idx}
              href={t.href}
              className="editorial-tool-card--compact group p-5 flex flex-col justify-between min-w-0 outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--text-3)]">
                    {t.category}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors mb-1.5 flex items-center justify-between gap-2">
                  <span className="truncate">{t.name}</span>
                  <ArrowUpRight className="w-4 h-4 text-[var(--text-3)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                </h3>
                <p className="text-[13.5px] text-[var(--text-2)] leading-relaxed line-clamp-2">
                  {t.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
