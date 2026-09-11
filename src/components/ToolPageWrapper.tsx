"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, ShieldCheck, Zap, Lock, ChevronDown, ChevronUp,
  HelpCircle, Sparkles, ArrowRight, CheckCircle2
} from "lucide-react";
import AdSlot from "./AdSlot";

export interface ToolStep {
  step: number;
  title: string;
  desc: string;
}

export interface ToolFeature {
  icon?: any;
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
  privacyNote = "100% Client-Side Engine • Zero Server Uploads • Complete Data Privacy",
  children,
  steps,
  features,
  relatedTools,
  faqs,
}: ToolPageWrapperProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Schema.org FAQ JSON-LD for rich snippets
  const faqSchema = faqs && faqs.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map((f) => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.a,
      }
    }))
  } : null;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      {/* 1. Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Home</span>
        </Link>
        <span className="text-zinc-600">/</span>
        <Link href="/#categories" className="hover:text-white transition-colors">
          {categoryName}
        </Link>
        <span className="text-zinc-600">/</span>
        <span className="text-zinc-200 font-medium">{toolName}</span>
      </nav>

      {/* 2. Tool Title & Explanation Header */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] text-zinc-300 text-xs font-mono border border-white/10">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>{tagline}</span>
          </span>
          <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
            Free &amp; Private
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-white">
          {toolName}
        </h1>

        <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-3xl">
          {description}
        </p>
      </div>

      {/* 3. The Functional Tool Interface (Workspace) */}
      <section aria-label="Tool Workspace" className="w-full max-w-full">
        {children}
      </section>

      {/* Privacy Guarantee Banner */}
      <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-400 font-mono">
        <div className="flex items-center gap-2 text-emerald-400">
          <Lock className="w-4 h-4 shrink-0" />
          <span className="text-zinc-300 font-semibold">{privacyNote}</span>
        </div>
        <div className="text-[11px] text-zinc-500">
          Powered by local WebAssembly &amp; Canvas API
        </div>
      </div>

      {/* 4. How It Works Steps */}
      {steps && steps.length > 0 && (
        <section className="pt-8 border-t border-white/[0.08] space-y-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-white/[0.04] text-zinc-400 text-xs font-medium mb-2 border border-white/10">
              <Zap className="w-3 h-3 text-amber-400" />
              <span>Step-by-Step Guide</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              How to Use {toolName}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {steps.map((step) => (
              <div key={step.step} className="p-5 rounded-2xl bg-[#0a0a0c] border border-white/10 space-y-2 relative">
                <div className="w-8 h-8 rounded-xl bg-white text-black font-black text-xs flex items-center justify-center font-mono shadow-sm">
                  0{step.step}
                </div>
                <h3 className="text-sm font-bold text-white pt-1">{step.title}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Key Features Grid */}
      {features && features.length > 0 && (
        <section className="pt-8 border-t border-white/[0.08] space-y-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-white/[0.04] text-zinc-400 text-xs font-medium mb-2 border border-white/10">
              <Sparkles className="w-3 h-3 text-purple-400" />
              <span>Core Capabilities</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Key Features &amp; Performance Highlights
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((feat, i) => (
              <div key={i} className="p-4 rounded-xl bg-[#0c0c0e] border border-white/[0.08] space-y-1.5">
                <div className="flex items-center gap-2 text-white font-semibold text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{feat.title}</span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed pl-6">
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. Sponsored Advertisement Area */}
      <AdSlot format="horizontal" />

      {/* 7. Related Tools (Internal Links for SEO) */}
      {relatedTools && relatedTools.length > 0 && (
        <section className="pt-8 border-t border-white/[0.08] space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-white">
                Related Online Utilities
              </h2>
              <p className="text-xs text-zinc-400">
                Explore companion tools in the ToolOut privacy suite.
              </p>
            </div>
            <Link href="/#tools-directory" className="text-xs font-semibold text-white hover:underline hidden sm:inline">
              View all tools →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {relatedTools.map((rel, idx) => (
              <Link
                key={idx}
                href={rel.path}
                className="p-4 rounded-2xl bg-[#0a0a0c] border border-white/10 hover:border-white/30 hover:bg-[#121215] transition-all flex flex-col justify-between group text-decoration-none"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold text-white group-hover:text-zinc-100 transition-colors">
                      {rel.title}
                    </h3>
                    {rel.badge && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-white border border-white/10">
                        {rel.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                    {rel.desc}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-white group-hover:translate-x-1 transition-transform">
                  <span>Open Tool</span>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 8. FAQ Section */}
      {faqs && faqs.length > 0 && (
        <section className="pt-8 border-t border-white/[0.08] space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] text-xs font-mono text-zinc-400 border border-white/10">
              <HelpCircle className="w-3.5 h-3.5 text-zinc-300" />
              <span>FREQUENTLY ASKED QUESTIONS</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Questions &amp; Answers About {toolName}
            </h2>
          </div>

          <div className="max-w-3xl mx-auto space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className="rounded-xl bg-[#0a0a0c] border border-white/10 overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 text-sm font-semibold text-white hover:text-zinc-200 transition-colors"
                    aria-expanded={isOpen}
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-zinc-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-xs text-zinc-400 leading-relaxed border-t border-white/[0.06] pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
