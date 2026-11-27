'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Lock,
  ShieldCheck,
  Sparkles,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import AdSlot from './AdSlot';

export interface ToolStep {
  step: number;
  title: string;
  desc: string;
}
export interface ToolFeature {
  icon?: LucideIcon;
  title: string;
  desc: string;
}
export interface ToolFaq {
  q: string;
  a: string;
}
export interface RelatedTool {
  title: string;
  desc: string;
  path: string;
  badge?: string;
}

interface ToolPageWrapperProps {
  toolName: string;
  categoryName: string;
  categorySlug?: string;
  tagline: string;
  description: string;
  privacyNote?: string;
  children: React.ReactNode;
  steps?: ToolStep[];
  features?: ToolFeature[];
  relatedTools?: RelatedTool[];
  faqs?: ToolFaq[];
}

export default function ToolPageWrapper({
  toolName,
  categoryName,
  tagline,
  description,
  privacyNote = 'Your work stays in your browser whenever this tool supports local processing.',
  children,
  steps,
  features,
  relatedTools,
  faqs,
}: ToolPageWrapperProps) {
  const faqSchema = faqs?.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: { '@type': 'Answer', text: faq.a },
        })),
      }
    : null;

  return (
    <div className="w-full min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-150 py-8 px-4 sm:px-8 lg:px-14">
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c'),
          }}
        />
      )}

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="no-print flex flex-wrap items-center gap-2 text-xs text-[var(--text-3)] font-medium max-w-[1440px] mx-auto mb-6"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All tools
        </Link>
        <span className="text-[var(--border-soft)]">/</span>
        <Link
          href="/#tool-directory"
          className="transition-colors hover:text-[var(--accent)]"
        >
          {categoryName}
        </Link>
        <span className="text-[var(--border-soft)]">/</span>
        <span className="font-semibold text-[var(--text)]">{toolName}</span>
      </nav>

      {/* Tool Intro Header */}
      <section className="no-print max-w-[1440px] mx-auto mb-8 grid gap-6 lg:grid-cols-[1fr_17rem] lg:items-end">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--surface-2)] text-[var(--accent)] border border-[var(--border-soft)]">
            <Sparkles className="h-3.5 w-3.5" />
            {tagline}
          </div>
          <h1
            className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-[var(--text)]"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            {toolName}
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-[var(--text-2)]">
            {description}
          </p>
        </div>
        <div
          className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] text-left"
          style={{ boxShadow: '3px 3px 0 var(--border)' }}
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
            <ShieldCheck className="h-4 w-4 text-[var(--success)]" />
            Ready when you are
          </div>
          <p className="mt-1 text-xs text-[var(--text-2)]">
            No account required to get started. 100% Free.
          </p>
        </div>
      </section>

      {/* Main Tool Content */}
      <section
        aria-label={`${toolName} workspace`}
        className="max-w-[1440px] mx-auto mb-8"
      >
        <div className="mb-4 flex items-center justify-between border-b border-[var(--border-soft)] pb-3">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] font-mono text-xs font-bold flex items-center justify-center border border-[var(--border-soft)]">
              01
            </span>
            <h2 className="text-base font-bold text-[var(--text)] uppercase tracking-wider">
              Workspace
            </h2>
          </div>
          <span className="text-xs text-[var(--text-3)] hidden sm:inline">
            Complete the form, then export your result.
          </span>
        </div>

        <div className="tool-workspace__content">{children}</div>
      </section>

      {/* Privacy Guarantee Strip */}
      <aside
        className="no-print max-w-[1440px] mx-auto flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--success-soft)] border border-[var(--border-soft)] text-xs text-[var(--text-2)]"
      >
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 shrink-0 text-[var(--success)]" />
          <span>{privacyNote}</span>
        </div>
        <span className="font-semibold text-[var(--success)] shrink-0 hidden sm:inline">
          Private by default
        </span>
      </aside>

      {/* How it works */}
      {steps?.length ? (
        <section className="no-print max-w-[1440px] mx-auto mt-12 border-t border-[var(--border-soft)] pt-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              How it works
            </p>
            <h2
              className="mt-1 text-2xl sm:text-3xl font-normal text-[var(--text)]"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              Complete your task in a few steps.
            </h2>
          </div>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {steps.map((step) => (
              <li
                key={step.step}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
                style={{ boxShadow: '3px 3px 0 var(--border)' }}
              >
                <span className="grid h-7 w-7 place-items-center rounded-xl bg-[var(--surface-2)] text-xs font-bold text-[var(--accent)] font-mono border border-[var(--border-soft)]">
                  0{step.step}
                </span>
                <h3 className="mt-3 text-base font-semibold text-[var(--text)]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[var(--text-2)]">
                  {step.desc}
                </p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {/* Features */}
      {features?.length ? (
        <section className="no-print max-w-[1440px] mx-auto mt-12 border-t border-[var(--border-soft)] pt-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              What you can do
            </p>
            <h2
              className="mt-1 text-2xl sm:text-3xl font-normal text-[var(--text)]"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              Useful details, without the clutter.
            </h2>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon ?? CheckCircle2;
              return (
                <article
                  key={`${feature.title}-${index}`}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
                  style={{ boxShadow: '2px 2px 0 var(--border-soft)' }}
                >
                  <Icon className="h-5 w-5 text-[var(--accent)]" />
                  <h3 className="mt-3 text-base font-semibold text-[var(--text)]">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[var(--text-2)]">
                    {feature.desc}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Related Tools */}
      {relatedTools?.length ? (
        <section className="no-print max-w-[1440px] mx-auto mt-12 border-t border-[var(--border-soft)] pt-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                Keep going
              </p>
              <h2
                className="mt-1 text-2xl sm:text-3xl font-normal text-[var(--text)]"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                Related tools
              </h2>
            </div>
            <Link
              href="/#tool-directory"
              className="hidden items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline sm:inline-flex"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedTools.map((tool) => (
              <Link
                key={tool.path}
                href={tool.path}
                className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
                style={{ boxShadow: '3px 3px 0 var(--border)' }}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                    {tool.title}
                  </h3>
                  {tool.badge && (
                    <span className="rounded-full bg-[var(--surface-2)] border border-[var(--border-soft)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--text-2)]">
                      {tool.badge}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[var(--text-2)]">
                  {tool.desc}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)]">
                  Open tool <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* FAQs */}
      {faqs?.length ? (
        <section className="no-print max-w-[1440px] mx-auto mt-12 border-t border-[var(--border-soft)] pt-10">
          <div className="max-w-2xl mb-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
              <HelpCircle className="h-3.5 w-3.5" />
              Helpful answers
            </p>
            <h2
              className="mt-1 text-2xl sm:text-3xl font-normal text-[var(--text)]"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              Questions about {toolName}
            </h2>
          </div>
          <div className="space-y-3 max-w-3xl">
            {faqs.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden"
                style={{ boxShadow: '2px 2px 0 var(--border-soft)' }}
              >
                <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[var(--text)] group-open:text-[var(--accent)] hover:text-[var(--accent)] transition-colors list-none">
                  <span>{faq.q}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180 text-[var(--text-3)]" />
                </summary>
                <div className="px-5 pb-5 pt-1 text-xs sm:text-sm leading-relaxed text-[var(--text-2)] border-t border-[var(--border-soft)] bg-[var(--surface-2)]">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      <div className="no-print max-w-[1440px] mx-auto mt-12">
        <AdSlot format="horizontal" />
      </div>

      <section className="no-print max-w-[1440px] mx-auto mt-8 flex items-center gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface)] p-4 text-xs text-[var(--text-2)]">
        <Zap className="h-4 w-4 shrink-0 text-[var(--accent)]" />
        <span>
          Need something else? Browse the directory for another focused workspace.
        </span>
        <Link
          href="/#tool-directory"
          className="ml-auto shrink-0 font-semibold text-[var(--accent)] hover:underline"
        >
          Browse tools
        </Link>
      </section>
    </div>
  );
}
