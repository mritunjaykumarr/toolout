'use client';

import React, { ReactNode } from 'react';
import Link from 'next/link';
import { ChevronRight, ShieldCheck, Zap, Lock, Sparkles } from 'lucide-react';
import Badge from './Badge';
import { ToolFaqAccordion, FAQItem } from './ToolFaqAccordion';
import { RelatedToolsGrid, RelatedTool } from './RelatedToolsGrid';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface HowToStep {
  title: string;
  description: string;
}

export interface ToolShellProps {
  breadcrumbs: BreadcrumbItem[];
  title: string;
  italicTitleWord?: string;
  description: string;
  icon?: ReactNode;
  iconBgColor?: string; // pastel tile color
  badges?: { label: string; variant?: 'neutral' | 'success' | 'warning' | 'info' | 'accent' }[];
  modeTabs?: ReactNode;
  
  // Two-column workspace
  inputsArea: ReactNode;
  previewArea: ReactNode;

  // Bottom info blocks
  howToSteps?: HowToStep[];
  faqs?: FAQItem[];
  relatedTools?: RelatedTool[];
  disclaimer?: string;
}

export function ToolShell({
  breadcrumbs,
  title,
  italicTitleWord,
  description,
  icon,
  iconBgColor = 'var(--pastel-sand)',
  badges = [
    { label: 'Free Forever', variant: 'success' },
    { label: '100% Client-Side', variant: 'neutral' },
    { label: 'No Signup', variant: 'neutral' },
  ],
  modeTabs,
  inputsArea,
  previewArea,
  howToSteps,
  faqs,
  relatedTools,
  disclaimer,
}: ToolShellProps) {
  // Render title with optional vermilion italic word
  const renderTitle = () => {
    if (!italicTitleWord) return title;
    const parts = title.split(italicTitleWord);
    if (parts.length < 2) return title;
    return (
      <>
        {parts[0]}
        <em className="text-[var(--accent)] font-normal italic">
          {italicTitleWord}
        </em>
        {parts.slice(1).join(italicTitleWord)}
      </>
    );
  };

  return (
    <div className="w-full min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-150">
      {/* Outer container: Max width 1440px, editorial margins */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 py-6 sm:py-10">
        
        {/* 1. Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-xs text-[var(--text-3)] font-medium">
          <Link href="/" className="hover:text-[var(--accent)] transition-colors">
            Home
          </Link>
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              <ChevronRight className="w-3.5 h-3.5 text-[var(--border-soft)]" />
              {crumb.href ? (
                <Link href={crumb.href} className="hover:text-[var(--accent)] transition-colors">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-[var(--text)] font-semibold" aria-current="page">
                  {crumb.label}
                </span>
              )}
            </React.Fragment>
          ))}
        </nav>

        {/* 2. Tool Header */}
        <header className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 mb-4">
            {icon && (
              <div
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 border-[var(--border)] flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: iconBgColor,
                  boxShadow: '4px 4px 0 var(--border)',
                }}
              >
                {icon}
              </div>
            )}

            <div>
              <h1
                className="text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-[var(--text)] leading-[1.08] mb-2"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                {renderTitle()}
              </h1>
              <p className="text-sm sm:text-base text-[var(--text-2)] max-w-2xl leading-relaxed">
                {description}
              </p>
            </div>
          </div>

          {/* Trust badges strip */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {badges.map((b, i) => (
              <Badge key={i} variant={b.variant} size="sm">
                {b.label}
              </Badge>
            ))}
          </div>

          {/* Mode Tabs if present */}
          {modeTabs && <div className="mt-6">{modeTabs}</div>}
        </header>

        {/* 3. Main Workspace: Two-column grid (Left 55% inputs, Right 45% preview) */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Form & Configuration (7 cols on lg) */}
          <section className="lg:col-span-7 flex flex-col gap-6 min-w-0 w-full" aria-label="Tool configuration">
            {inputsArea}
          </section>

          {/* Right Column: Live Output / Preview & Validation (5 cols on lg) */}
          <aside className="lg:col-span-5 flex flex-col gap-6 static lg:sticky lg:top-24 min-w-0 w-full" aria-label="Live preview and results">
            {previewArea}
          </aside>
        </main>

        {/* 4. How It Works Steps (if provided) */}
        {howToSteps && howToSteps.length > 0 && (
          <section className="mt-14 sm:mt-18 pt-10 border-t border-[var(--border-soft)]">
            <div className="mb-6">
              <h3
                className="text-2xl sm:text-3xl font-normal text-[var(--text)]"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                How It Works in 3 Quick Steps
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-2)] mt-1">
                Optimized for Indian portal specifications and instant downloads
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {howToSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] relative"
                  style={{ boxShadow: '3px 3px 0 var(--border)' }}
                >
                  <div className="w-8 h-8 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] font-mono text-xs font-bold flex items-center justify-center text-[var(--accent)] mb-3">
                    0{idx + 1}
                  </div>
                  <h4 className="text-base font-semibold text-[var(--text)] mb-1">
                    {step.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-[var(--text-2)] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. FAQs Section */}
        {faqs && <ToolFaqAccordion faqs={faqs} />}

        {/* 6. Related Tools Grid */}
        {relatedTools && <RelatedToolsGrid tools={relatedTools} />}

        {/* 7. Portal Disclaimer */}
        {disclaimer && (
          <footer className="mt-12 pt-6 border-t border-[var(--border-soft)] text-center text-xs text-[var(--text-3)]">
            <p>{disclaimer}</p>
          </footer>
        )}
      </div>
    </div>
  );
}
