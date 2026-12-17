'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface FAQItem {
  question: string;
  answer: string | React.ReactNode;
}

export interface ToolFaqAccordionProps {
  faqs: FAQItem[];
  title?: string;
  subtitle?: string;
}

export function ToolFaqAccordion({
  faqs,
  title = 'Frequently Asked Questions',
  subtitle = 'Official criteria, portal guidelines, and file specifications',
}: ToolFaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  if (!faqs || faqs.length === 0) return null;

  return (
    <div className="w-full mt-14 sm:mt-18 pt-10 border-t border-[var(--border-soft)]">
      <div className="mb-6">
        <h3
          className="text-2xl sm:text-3xl font-normal text-[var(--text)]"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          {title}
        </h3>
        {subtitle && (
          <p className="text-sm text-[var(--text-2)] mt-1">{subtitle}</p>
        )}
      </div>

      <div className="space-y-3">
        {faqs.map((faq, i) => {
          const isOpen = openIndex === i;
          return (
              <div
                key={i}
                className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] overflow-hidden transition-all duration-150"
                style={{
                  boxShadow: isOpen ? '4px 4px 0 var(--shadow-hard)' : '2px 2px 0 var(--shadow-hard)',
                }}
              >
                <button
                  type="button"
                  onClick={() => toggle(i)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between p-4 sm:p-5 text-left text-sm sm:text-base font-semibold text-[var(--text)] hover:text-[var(--accent)] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[var(--text-2)] transition-transform duration-200 shrink-0 ml-4 ${
                      isOpen ? 'transform rotate-180 text-[var(--accent)]' : ''
                    }`}
                  />
                </button>
                {/* Always rendered so crawlers and find-in-page can read closed answers */}
                <div
                  hidden={!isOpen}
                  className="px-4 pb-5 sm:px-5 pt-0 text-sm text-[var(--text-2)] leading-relaxed border-t border-[var(--border-soft)] bg-[var(--surface-2)]"
                >
                  <div className="pt-3">{faq.answer}</div>
                </div>
              </div>
          );
        })}
      </div>
    </div>
  );
}
