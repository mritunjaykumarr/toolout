"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, ChevronUp, HelpCircle, Lock, ShieldCheck, Sparkles, Zap, type LucideIcon } from "lucide-react";
import AdSlot from "./AdSlot";

export interface ToolStep { step: number; title: string; desc: string; }
export interface ToolFeature { icon?: LucideIcon; title: string; desc: string; }
export interface ToolFaq { q: string; a: string; }
export interface RelatedTool { title: string; desc: string; path: string; badge?: string; }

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

export default function ToolPageWrapper({ toolName, categoryName, tagline, description, privacyNote = "Your work stays in your browser whenever this tool supports local processing.", children, steps, features, relatedTools, faqs }: ToolPageWrapperProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const faqSchema = faqs?.length ? { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": faqs.map((faq) => ({ "@type": "Question", "name": faq.q, "acceptedAnswer": { "@type": "Answer", "text": faq.a } })) } : null;

  return (
    <div className="tool-screen">
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Link href="/" className="inline-flex items-center gap-1.5 transition-colors hover:text-sky-600 dark:hover:text-sky-200"><ArrowLeft className="h-3.5 w-3.5" />All tools</Link><span className="text-slate-400 dark:text-slate-600">/</span><Link href="/#tool-directory" className="transition-colors hover:text-sky-600 dark:hover:text-sky-200">{categoryName}</Link><span className="text-slate-400 dark:text-slate-600">/</span><span className="font-medium text-slate-900 dark:text-slate-200">{toolName}</span>
      </nav>

      <section className="mt-7 grid gap-6 border-b border-slate-200 dark:border-slate-700/70 pb-9 lg:grid-cols-[1fr_17rem] lg:items-end">
        <div className="max-w-3xl">
          <div className="eyebrow"><Sparkles className="h-3.5 w-3.5" />{tagline}</div>
          <h1 className="mt-4 text-3xl font-semibold tracking-[-.045em] text-slate-900 dark:text-white sm:text-4xl">{toolName}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400 sm:text-[.95rem]">{description}</p>
        </div>
        <div className="rounded-xl border border-sky-500/20 bg-sky-50 dark:border-sky-300/15 dark:bg-sky-400/[.07] p-4"><div className="flex items-center gap-2 text-sm font-semibold text-sky-900 dark:text-sky-100"><ShieldCheck className="h-4 w-4 text-sky-600 dark:text-sky-300" />Use with confidence</div><p className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-300">No account required to get started.</p></div>
      </section>

      <section aria-label={`${toolName} workspace`} className="mt-8">
        <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-base font-semibold text-slate-900 dark:text-white">Workspace</h2><span className="hidden text-xs text-slate-500 sm:inline">Complete the task below, then export your result.</span></div>
        {children}
      </section>

      <aside className="mt-6 flex flex-col gap-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/60 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"><div className="flex items-start gap-2 text-slate-700 dark:text-slate-300"><Lock className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-300" /><span>{privacyNote}</span></div><span className="shrink-0 font-medium text-sky-700 dark:text-sky-200">Private by default</span></aside>

      {steps?.length ? <section className="mt-12 border-t border-slate-200 dark:border-slate-700/70 pt-10"><div><p className="section-kicker">How it works</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Complete your task in a few steps.</h2></div><ol className="mt-6 grid gap-4 md:grid-cols-3">{steps.map((step) => <li key={step.step} className="rounded-xl border border-slate-200 dark:border-slate-700/70 bg-white dark:bg-slate-900/45 p-5 shadow-xs"><span className="grid h-7 w-7 place-items-center rounded-full bg-sky-100 dark:bg-sky-200 text-[11px] font-bold text-sky-950 dark:text-slate-950">{step.step}</span><h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">{step.title}</h3><p className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-400">{step.desc}</p></li>)}</ol></section> : null}

      {features?.length ? <section className="mt-12 border-t border-slate-200 dark:border-slate-700/70 pt-10"><div><p className="section-kicker">What you can do</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Useful details, without the clutter.</h2></div><div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{features.map((feature, index) => { const Icon = feature.icon ?? CheckCircle2; return <article key={`${feature.title}-${index}`} className="rounded-xl border border-slate-200 dark:border-slate-700/70 bg-white dark:bg-slate-900/45 p-4 shadow-xs"><Icon className="h-4 w-4 text-sky-600 dark:text-sky-300" /><h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">{feature.title}</h3><p className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-400">{feature.desc}</p></article>; })}</div></section> : null}

      {relatedTools?.length ? <section className="mt-12 border-t border-slate-200 dark:border-slate-700/70 pt-10"><div className="flex items-end justify-between gap-4"><div><p className="section-kicker">Keep going</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Related tools</h2></div><Link href="/#tool-directory" className="hidden items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-200 hover:text-sky-900 dark:hover:text-sky-100 sm:inline-flex">View all <ArrowRight className="h-3.5 w-3.5" /></Link></div><div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{relatedTools.map((tool) => <Link key={tool.path} href={tool.path} className="group rounded-xl border border-slate-200 dark:border-slate-700/70 bg-white dark:bg-slate-900/45 p-4 transition-colors hover:border-sky-400 hover:bg-sky-50/50 dark:hover:border-sky-300/40 dark:hover:bg-slate-800 shadow-xs"><div className="flex items-start justify-between gap-2"><h3 className="text-sm font-semibold text-slate-900 dark:text-white">{tool.title}</h3>{tool.badge && <span className="rounded-full bg-slate-100 dark:bg-slate-700 px-2 py-0.5 text-[9px] font-medium text-slate-700 dark:text-slate-200">{tool.badge}</span>}</div><p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-400">{tool.desc}</p><span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-200 transition-transform group-hover:translate-x-0.5">Open tool <ArrowRight className="h-3.5 w-3.5" /></span></Link>)}</div></section> : null}

      {faqs?.length ? <section className="mt-12 border-t border-slate-200 dark:border-slate-700/70 pt-10"><div className="max-w-2xl"><p className="section-kicker"><HelpCircle className="h-3.5 w-3.5" />Helpful answers</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Questions about {toolName}</h2></div><div className="mt-6 max-w-3xl divide-y divide-slate-200 dark:divide-slate-700/70 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700/70 bg-white dark:bg-slate-900/45 shadow-xs">{faqs.map((faq, index) => { const open = index === openFaq; return <div key={faq.q}><button type="button" onClick={() => setOpenFaq(open ? null : index)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-white/[.025]" aria-expanded={open}>{faq.q}{open ? <ChevronUp className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-300" /> : <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />}</button>{open && <p className="px-5 pb-5 text-xs leading-5 text-slate-600 dark:text-slate-400">{faq.a}</p>}</div>; })}</div></section> : null}

      <div className="mt-12"><AdSlot format="horizontal" /></div>
      <section className="mt-8 flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-900/30 p-4 text-xs text-slate-600 dark:text-slate-400 shadow-xs"><Zap className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-300" /><span>Need something else? Browse the directory for another focused workspace.</span><Link href="/#tool-directory" className="ml-auto shrink-0 font-semibold text-sky-700 dark:text-sky-200 hover:text-sky-900 dark:hover:text-white">Browse tools</Link></section>
    </div>
  );
}
