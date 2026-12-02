'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, BookOpen } from 'lucide-react';
import { getEnrichedBlogPosts } from '@/lib/blog-posts';

export function ToolRelatedGuide() {
  const pathname = usePathname();
  if (!pathname) return null;

  const cleanPath = pathname.split('?')[0].replace(/\/$/, '') || '/';
  const posts = getEnrichedBlogPosts();

  const matchingGuide =
    posts.find((post) => post.relatedTool.href === cleanPath) ??
    posts
      .filter((post) => post.toolPaths?.includes(cleanPath))
      .sort(
        (a, b) =>
          (a.toolPaths?.indexOf(cleanPath) ?? 99) -
          (b.toolPaths?.indexOf(cleanPath) ?? 99)
      )[0];

  if (!matchingGuide) return null;

  return (
    <section
      className="w-full mt-10 sm:mt-12 pt-8 border-t border-[var(--border-soft)]"
      aria-label="Practical guide"
    >
      <div className="rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 shadow-[var(--shadow-hard-card)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            Practical Guide · {matchingGuide.readTime}
          </span>
          <h2
            className="text-xl sm:text-2xl font-normal text-[var(--text)] leading-snug break-words"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            {matchingGuide.title}
          </h2>
          <p className="text-sm text-[var(--text-2)] leading-relaxed max-w-2xl">
            {matchingGuide.description}
          </p>
        </div>

        <Link
          href={`/blog/${matchingGuide.slug}`}
          prefetch={false}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] text-[var(--accent-text-on)] px-4 py-2.5 text-xs font-semibold border border-[var(--border)] shadow-[var(--shadow-hard-sm)] transition-transform hover:-translate-y-0.5 shrink-0 self-start sm:self-center"
        >
          <span>Read Guide</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
