'use client';

import React from 'react';
import { TOOL_ILLUSTRATIONS, type ToolIllustrationConfig } from './types';
import {
  ArtUpiQr,
  ArtQrStudio,
  ArtExamPhoto,
  ArtPassportGrid,
  ArtBiodata,
  ArtAgeCalculator,
  ArtDocToPdf,
  ArtPdfCompressor,
  ArtAtsChecker,
  ArtRecruiterMatcher,
  ArtResumeBuilder,
  ArtPdfEditor,
  ArtPdfSuite,
  ArtWordToPdf,
  ArtPdfToWord,
  ArtImageResizer,
  ArtFileConverter,
  ArtBgRemover,
  ArtWordCounter,
  ArtCaseConverter,
  ArtAiHumanizer,
  ArtInvoice,
  ArtJsonFormatter,
  ArtJsonToTs,
  ArtPlayground,
  ArtDiffChecker,
  ArtPasswordGenerator,
  ArtDevUtils,
  ArtDomainChecker,
  ArtOgPreview,
  ArtBulkMailer,
  ArtQuizMaker,
  ArtLinkShortener,
  ArtNeutralFallback,
} from './ToolCardSvgs';

export interface ToolCardArtProps {
  toolId: string;
  title?: string;
  illustration?: ToolIllustrationConfig;
  className?: string;
}

export default function ToolCardArt({
  toolId,
  title = 'Tool',
  illustration,
  className = '',
}: ToolCardArtProps) {
  const config = illustration || TOOL_ILLUSTRATIONS[toolId] || {
    id: toolId,
    bgToken: 'var(--art-stone)',
    alt: `${title} tool preview`,
  };

  const renderArt = () => {
    switch (config.id) {
      case 'upi-qr-generator':
        return <ArtUpiQr />;
      case 'qr-code-generator':
        return <ArtQrStudio />;
      case 'exam-photo-resizer':
        return <ArtExamPhoto />;
      case 'passport-photo-maker':
        return <ArtPassportGrid />;
      case 'biodata-maker':
        return <ArtBiodata />;
      case 'age-calculator':
        return <ArtAgeCalculator />;
      case 'doc-to-pdf':
        return <ArtDocToPdf />;
      case 'pdf-compressor':
        return <ArtPdfCompressor />;
      case 'ats-checker':
        return <ArtAtsChecker />;
      case 'recruiter-matcher':
        return <ArtRecruiterMatcher />;
      case 'resume-builder':
        return <ArtResumeBuilder />;
      case 'pdf-editor':
        return <ArtPdfEditor />;
      case 'pdf-suite':
        return <ArtPdfSuite />;
      case 'word-to-pdf':
        return <ArtWordToPdf />;
      case 'pdf-to-word':
        return <ArtPdfToWord />;
      case 'image-resizer':
        return <ArtImageResizer />;
      case 'file-converter':
        return <ArtFileConverter />;
      case 'hd-background-remover':
        return <ArtBgRemover />;
      case 'word-counter':
        return <ArtWordCounter />;
      case 'case-converter':
        return <ArtCaseConverter />;
      case 'ai-humanizer':
        return <ArtAiHumanizer />;
      case 'invoice-generator':
        return <ArtInvoice />;
      case 'json-formatter':
        return <ArtJsonFormatter />;
      case 'json-to-ts':
        return <ArtJsonToTs />;
      case 'playground':
        return <ArtPlayground />;
      case 'diff-checker':
        return <ArtDiffChecker />;
      case 'password-generator':
        return <ArtPasswordGenerator />;
      case 'dev-utils':
        return <ArtDevUtils />;
      case 'domain-checker':
        return <ArtDomainChecker />;
      case 'og-preview':
        return <ArtOgPreview />;
      case 'bulk-mailer':
        return <ArtBulkMailer />;
      case 'quiz-maker':
        return <ArtQuizMaker />;
      case 'link-shortener':
        return <ArtLinkShortener />;
      default:
        return <ArtNeutralFallback />;
    }
  };

  return (
    <div
      data-testid="tool-card-art"
      data-illustration-id={config.id}
      className={`tool-card-illustration-wrapper border-b-[1.5px] border-[var(--border)] transition-colors duration-150 ${className}`}
      style={{ backgroundColor: config.bgToken }}
    >
      <svg
        viewBox="0 0 300 130"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={config.alt}
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        {renderArt()}
      </svg>
    </div>
  );
}
