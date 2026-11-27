'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export interface RelatedTool {
  name: string;
  description: string;
  href: string;
  category: string;
  badge?: string;
}

export interface RelatedToolsGridProps {
  tools: RelatedTool[];
  title?: string;
}

export function RelatedToolsGrid({
  tools,
  title = 'Complementary Tools You May Need',
}: RelatedToolsGridProps) {
  if (!tools || tools.length === 0) return null;

  return (
    <div className="w-full mt-12 sm:mt-16 pt-10 border-t border-[var(--border-soft)]">
      <div className="mb-6">
        <h3
          className="text-2xl sm:text-3xl font-normal text-[var(--text)]"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-[var(--text-2)] mt-1">
          Commonly used together for application forms and document preparation
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tools.map((t, idx) => (
          <Link
            key={idx}
            href={t.href}
            className="group p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex flex-col justify-between hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all duration-150"
            style={{
              boxShadow: '3px 3px 0 var(--border)',
            }}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                  {t.category}
                </span>
                {t.badge && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--text-2)] border border-[var(--border-soft)]">
                    {t.badge}
                  </span>
                )}
              </div>
              <h4 className="text-base font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors mb-1.5 flex items-center justify-between">
                <span>{t.name}</span>
                <ArrowUpRight className="w-4 h-4 text-[var(--text-3)] group-hover:text-[var(--accent)] transition-colors" />
              </h4>
              <p className="text-xs text-[var(--text-2)] leading-relaxed">
                {t.description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
