'use client';

import Link from 'next/link';
import { CATEGORIES, TOOLS } from '@/lib/tools';
import ToolCard from '@/components/ToolCard';

export default function ToolsDirectoryClient() {
  const visibleCategories = CATEGORIES.filter(
    (category) => !['all', 'trending'].includes(category.key)
  );

  return (
    <div className="w-full min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-150">
      <div className="safe-container py-8 sm:py-12">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-3)] font-medium"
        >
          <Link href="/" className="hover:text-[var(--accent)] transition-colors">
            Home
          </Link>
          <span className="text-[var(--border-soft)]">/</span>
          <span className="text-[var(--text)] font-semibold" aria-current="page">
            Tools
          </span>
        </nav>

        <header className="mb-8 border-b border-[var(--border-soft)] pb-6">
          <h1
            className="text-3xl sm:text-5xl font-normal tracking-tight text-[var(--text)] leading-[1.06]"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            All <em className="text-[var(--accent)] italic font-normal">tools</em> by category
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[var(--text-2)] max-w-2xl leading-relaxed">
            Choose a workspace below. Every utility runs fast with clear data handling and zero bloat.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {visibleCategories.map((cat) => (
              <a
                key={cat.key}
                href={`#${cat.key}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--surface)] text-[var(--text)] border border-[var(--border)] hover:text-[var(--accent)] transition-colors"
                style={{ boxShadow: '2px 2px 0 var(--shadow-hard)' }}
              >
                <span>{cat.label}</span>
              </a>
            ))}
          </div>
        </header>

        <div className="space-y-12">
          {visibleCategories.map((category) => {
            const categoryTools = TOOLS.filter((tool) => tool.category === category.key);
            if (categoryTools.length === 0) return null;
            return (
              <section key={category.key} id={category.key} className="min-w-0">
                <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h2
                      className="text-2xl sm:text-3xl font-normal text-[var(--text)]"
                      style={{ fontFamily: 'var(--font-serif)' }}
                    >
                      {category.label}
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--text-2)] mt-0.5">
                      {category.description}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[var(--text-3)]">
                    {categoryTools.length} {categoryTools.length === 1 ? 'tool' : 'tools'}
                  </span>
                </div>

                <div className="editorial-tool-grid">
                  {categoryTools.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
