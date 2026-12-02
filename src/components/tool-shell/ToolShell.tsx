'use client';

import React, { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check } from 'lucide-react';
import Badge from './Badge';
import { ToolFaqAccordion, FAQItem } from './ToolFaqAccordion';
import { RelatedToolsGrid, RelatedTool } from './RelatedToolsGrid';
import { ToolRelatedGuide } from './ToolRelatedGuide';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface HowToStep {
  title: string;
  description: string;
}

export interface WorkflowColumn {
  title: string;
  description: string;
}

export interface ToolPresetChip {
  id: string;
  label: string;
}

export type ProcessingMode = 'client' | 'server' | 'hybrid';

export interface ToolShellProps {
  breadcrumbs: BreadcrumbItem[];
  eyebrow?: string;
  title: string;
  italicTitleWord?: string;
  description: string;
  icon?: ReactNode;
  iconBgColor?: string;
  processingMode?: ProcessingMode;
  trustItems?: string[];
  badges?: { label: string; variant?: 'neutral' | 'success' | 'warning' | 'info' | 'accent' }[];
  modeTabs?: ReactNode;

  // Optional preset row ("Start from a preset:")
  presetsLabel?: string;
  presets?: ToolPresetChip[];
  activePresetId?: string;
  onSelectPreset?: (id: string) => void;

  // Workspace: either unified full-width workspace (2-pane framed / stacked) OR inputsArea + previewArea 12-col split
  workspace?: ReactNode;
  inputsArea?: ReactNode;
  previewArea?: ReactNode;

  // Bottom editorial sections ("Why use it" 01-03 + "Ideal workflows" pastel panel)
  whyUseTitle?: string;
  whyUseIntro?: string;
  whyUseFeatures?: HowToStep[];
  howToSteps?: HowToStep[];
  idealWorkflowsTitle?: string;
  idealWorkflows?: WorkflowColumn[];
  workflowsTone?: 'sage' | 'sand' | 'marigold';

  // FAQs + Related tools (<ToolCard variant="compact">)
  faqs?: FAQItem[];
  faqTitle?: string;
  faqSubtitle?: string;
  relatedTools?: RelatedTool[];
  relatedToolIds?: string[];
  disclaimer?: string;
}

const TILE_PASTELS = ['var(--art-marigold)', 'var(--art-sage)', 'var(--art-blush)'];

export function ToolShell({
  breadcrumbs,
  eyebrow,
  title,
  italicTitleWord,
  description,
  icon,
  iconBgColor = 'var(--art-sand)',
  processingMode = 'client',
  trustItems,
  badges,
  modeTabs,
  presetsLabel = 'Start from a preset:',
  presets,
  activePresetId,
  onSelectPreset,
  workspace,
  inputsArea,
  previewArea,
  whyUseTitle,
  whyUseIntro,
  whyUseFeatures,
  howToSteps,
  idealWorkflowsTitle = 'Ideal Engineering Workflows',
  idealWorkflows,
  workflowsTone = 'sage',
  faqs,
  faqTitle,
  faqSubtitle,
  relatedTools,
  relatedToolIds,
  disclaimer,
}: ToolShellProps) {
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

  // Accurate default trust items per execution mode (never falsify browser-only on server tools)
  const resolvedTrustItems =
    trustItems && trustItems.length > 0
      ? trustItems
      : processingMode === 'server'
      ? ['Live registry & DNS query', 'No sign-up', 'Free forever']
      : processingMode === 'hybrid'
      ? ['No account required', 'Strict session handling', 'Free forever']
      : ['Runs in your browser', 'No sign-up', 'Free forever'];

  const resolvedEyebrow =
    eyebrow ||
    (breadcrumbs.length >= 2
      ? `${breadcrumbs[0]?.label || 'ToolOut'} · ${breadcrumbs[breadcrumbs.length - 1]?.label}`
      : 'ToolOut · Utility Workspace');

  const numberedCards = whyUseFeatures && whyUseFeatures.length > 0 ? whyUseFeatures : howToSteps;
  const resolvedWhyTitle =
    whyUseTitle ||
    (whyUseFeatures && whyUseFeatures.length > 0
      ? `Why use this tool`
      : 'How it works in 3 quick steps');

  // Filter out inaccurate client-side badges if badges prop passed alongside server processing
  const filteredBadges =
    badges && badges.length > 0
      ? badges.filter((b) => {
          if (processingMode === 'server') {
            return !/browser|client-side|offline|100% private/i.test(b.label);
          }
          return true;
        })
      : [];

  return (
    <div className="editorial-tool-shell w-full min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-150 overflow-x-clip">
      <div className="w-full max-w-[1440px] mx-auto px-[clamp(16px,5vw,64px)] py-6 sm:py-10 min-w-0">
        {/* 1. Breadcrumb: "← All tools / Category / Tool name" */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-[13px] text-[var(--text-2)] font-medium"
        >
          <Link
            href="/tools"
            className="inline-flex items-center gap-1.5 text-[var(--text-2)] hover:text-[var(--accent)] transition-colors no-underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>All tools</span>
          </Link>
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              <span className="text-[var(--text-3)]" aria-hidden="true">/</span>
              {crumb.href ? (
                <Link
                  href={crumb.href}
                  className="text-[var(--text-2)] hover:text-[var(--accent)] transition-colors no-underline"
                >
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

        {/* 2. Hero Block: Eyebrow with vermilion dot, Instrument Serif H1 (56-68px clamp), description + right trust stack */}
        <header className="mb-7 sm:mb-9">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-10">
            <div className="flex items-start gap-4 sm:gap-5 min-w-0 max-w-3xl">
              {icon && (
                <div
                  className="hidden sm:flex w-14 h-14 rounded-2xl border-[1.5px] border-[var(--border)] items-center justify-center shrink-0 mt-1 text-[var(--text)]"
                  style={{
                    backgroundColor: iconBgColor,
                    boxShadow: '4px 4px 0 var(--shadow-hard)',
                  }}
                  aria-hidden="true"
                >
                  {icon}
                </div>
              )}

              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 text-[12.5px] font-semibold uppercase tracking-[0.12em] text-[var(--text-2)] mb-3">
                  <span
                    className="w-2 h-2 rounded-full bg-[var(--accent)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{resolvedEyebrow}</span>
                </div>

                <h1
                  className="text-[clamp(2.4rem,5.2vw,4.15rem)] font-normal tracking-[-0.025em] text-[var(--text)] leading-[0.98] mb-3.5"
                  style={{ fontFamily: 'var(--font-serif)' }}
                >
                  {renderTitle()}
                </h1>

                <p className="text-base sm:text-[17px] text-[var(--text-2)] max-w-[640px] leading-[1.6]">
                  {description}
                </p>

                {filteredBadges.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 mt-4">
                    {filteredBadges.map((b, i) => (
                      <Badge key={i} variant={b.variant} size="sm">
                        {b.label}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right-aligned Trust Stack of green ticks */}
            <aside
              aria-label="Tool guarantees"
              className="lg:text-right shrink-0 flex flex-row lg:flex-col flex-wrap gap-x-5 gap-y-2 lg:items-end pb-1"
            >
              {resolvedTrustItems.map((item) => (
                <div
                  key={item}
                  className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[var(--text)]"
                >
                  <Check
                    className="w-4 h-4 text-[var(--success)] shrink-0"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </div>
              ))}
            </aside>
          </div>

          {modeTabs && <div className="mt-6">{modeTabs}</div>}
        </header>

        {/* 3. Optional Preset Row */}
        {presets && presets.length > 0 && onSelectPreset && (
          <div className="mb-5 flex flex-wrap items-center gap-2.5">
            <span className="text-[13px] font-semibold text-[var(--text-2)] mr-1">
              {presetsLabel}
            </span>
            {presets.map((preset) => {
              const isSelected = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  aria-pressed={isSelected}
                  className={`px-3.5 py-1.5 rounded-xl text-[13px] font-semibold border-[1.5px] transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--text)] text-[var(--bg)] border-[var(--border)] shadow-[2px_2px_0_var(--shadow-hard)]'
                      : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border-soft)] hover:border-[var(--border)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        )}

        {/* 4. Main Workspace */}
        <section className="min-w-0 w-full" aria-label="Tool workspace">
          {workspace ? (
            workspace
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 flex flex-col gap-6 min-w-0 w-full">
                {inputsArea}
              </div>
              <aside
                className="lg:col-span-5 flex flex-col gap-6 static lg:sticky lg:top-24 min-w-0 w-full"
                aria-label="Live preview and results"
              >
                {previewArea}
              </aside>
            </div>
          )}
        </section>

        {/* 5. "Why use it" (01-03 pastel numbered feature cards) + Pastel "Ideal workflows" 3-col panel */}
        {((numberedCards && numberedCards.length > 0) ||
          whyUseIntro ||
          (idealWorkflows && idealWorkflows.length > 0)) && (
          <section
            className="mt-14 sm:mt-16 pt-10 border-t border-[var(--border-soft)] space-y-8"
            aria-label={resolvedWhyTitle}
          >
            <div>
              <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)] mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                Why use it
              </span>
              <h2
                className="text-3xl sm:text-4xl font-normal text-[var(--text)] tracking-[-0.02em]"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                {resolvedWhyTitle}
              </h2>
              {whyUseIntro && (
                <p className="text-[15px] text-[var(--text-2)] max-w-3xl mt-2.5 leading-relaxed">
                  {whyUseIntro}
                </p>
              )}
            </div>

            {numberedCards && numberedCards.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {numberedCards.map((card, idx) => (
                  <article
                    key={idx}
                    className="p-5 sm:p-6 rounded-[18px] bg-[var(--surface)] border-[1.5px] border-[var(--border)] flex flex-col"
                    style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
                  >
                    <div
                      className="w-9 h-9 rounded-xl border-[1.5px] border-[var(--border)] font-mono text-xs font-bold flex items-center justify-center text-[var(--text)] mb-4"
                      style={{
                        backgroundColor: TILE_PASTELS[idx % TILE_PASTELS.length],
                        boxShadow: '2px 2px 0 var(--shadow-hard)',
                      }}
                    >
                      0{idx + 1}
                    </div>
                    <h3 className="text-base sm:text-[17px] font-semibold text-[var(--text)] mb-1.5">
                      {card.title}
                    </h3>
                    <p className="text-sm text-[var(--text-2)] leading-relaxed">
                      {card.description}
                    </p>
                  </article>
                ))}
              </div>
            )}

            {idealWorkflows && idealWorkflows.length > 0 && (
              <div
                className="p-6 sm:p-8 rounded-[20px] border-[1.5px] border-[var(--border)]"
                style={{
                  backgroundColor: `var(--art-${workflowsTone})`,
                  boxShadow: '6px 6px 0 var(--shadow-hard)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-[var(--border-soft)]">
                  <h3
                    className="text-2xl sm:text-3xl font-normal text-[var(--text)] m-0"
                    style={{ fontFamily: 'var(--font-serif)' }}
                  >
                    {idealWorkflowsTitle}
                  </h3>
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text)] font-mono">
                    Built for daily work
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {idealWorkflows.map((wf, idx) => (
                    <div key={idx} className="min-w-0">
                      <h4 className="text-sm sm:text-base font-bold text-[var(--text)] mb-1.5">
                        {wf.title}
                      </h4>
                      <p className="text-sm text-[var(--text-2)] leading-relaxed">
                        {wf.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* 6. FAQ Accordion */}
        {faqs && faqs.length > 0 && (
          <ToolFaqAccordion
            faqs={faqs}
            title={faqTitle}
            subtitle={faqSubtitle}
          />
        )}

        {/* 7. Contextual Guide Link */}
        <ToolRelatedGuide />

        {/* 8. Related Tools (<ToolCard variant="compact">) */}
        {(relatedToolIds?.length || relatedTools?.length) ? (
          <RelatedToolsGrid toolIds={relatedToolIds} tools={relatedTools} />
        ) : null}

        {/* Optional Portal Disclaimer */}
        {disclaimer && (
          <footer className="mt-12 pt-6 border-t border-[var(--border-soft)] text-center text-xs text-[var(--text-3)]">
            <p>{disclaimer}</p>
          </footer>
        )}
      </div>
    </div>
  );
}
