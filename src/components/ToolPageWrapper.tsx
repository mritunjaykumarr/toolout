'use client';

import React from 'react';
import {
  ToolShell,
  type ProcessingMode,
  type WorkflowColumn,
} from './tool-shell';
import { TOOLS } from '@/lib/tools';

export interface ToolStep {
  step: number;
  title: string;
  desc: string;
}
export interface ToolFeature {
  icon?: React.ComponentType<{ className?: string }>;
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
  processingMode?: ProcessingMode;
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
  processingMode = 'client',
  children,
  steps,
  features,
  relatedTools,
  faqs,
}: ToolPageWrapperProps) {
  const mappedSteps = steps?.map((s) => ({
    title: s.title,
    description: s.desc,
  }));

  const workflowCols: WorkflowColumn[] | undefined =
    features && features.length > 0
      ? features.slice(0, 3).map((f) => ({
          title: f.title,
          description: f.desc,
        }))
      : undefined;

  const mappedFaqs = faqs?.map((f) => ({
    question: f.q,
    answer: f.a,
  }));

  const mappedRelatedIds = relatedTools
    ?.map((t) => {
      const cleanPath = t.path.split('?')[0];
      const match = TOOLS.find(
        (item) => item.path === t.path || item.path.split('?')[0] === cleanPath
      );
      return match?.id;
    })
    .filter((id): id is string => Boolean(id));

  const fallbackRelated = relatedTools?.map((t) => ({
    name: t.title,
    description: t.desc,
    href: t.path,
    category: categoryName,
    badge: t.badge,
  }));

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
    <>
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c'),
          }}
        />
      )}
      <ToolShell
        breadcrumbs={[
          { label: categoryName, href: '/tools' },
          { label: toolName },
        ]}
        eyebrow={`${categoryName.toUpperCase()} · ${tagline.toUpperCase()}`}
        title={toolName}
        description={description}
        processingMode={processingMode}
        workspace={
          <div className="editorial-framed-workspace p-4 sm:p-6">
            {children}
          </div>
        }
        whyUseTitle={`Why use ${toolName}`}
        howToSteps={mappedSteps}
        idealWorkflowsTitle="Key Capabilities & Ideal Workflows"
        idealWorkflows={workflowCols}
        workflowsTone="sage"
        faqs={mappedFaqs}
        faqTitle={`Questions about ${toolName}`}
        relatedToolIds={
          mappedRelatedIds && mappedRelatedIds.length > 0
            ? mappedRelatedIds
            : undefined
        }
        relatedTools={
          !mappedRelatedIds || mappedRelatedIds.length === 0
            ? fallbackRelated
            : undefined
        }
      />
    </>
  );
}
