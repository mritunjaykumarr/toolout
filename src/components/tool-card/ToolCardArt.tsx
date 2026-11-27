'use client';

import React from 'react';
import { TOOL_ILLUSTRATIONS } from './types';
import {
  ArtUpiQr,
  ArtExamPhoto,
  ArtPassportGrid,
  ArtBiodata,
  ArtAgeCalculator,
  ArtDocToPdf,
  ArtAtsChecker,
  ArtResumeBuilder,
  ArtPdfEditor,
  ArtImageResizer,
  ArtWordCounter,
  ArtAiHumanizer,
  ArtInvoice,
  ArtJsonFormatter,
  ArtDiffChecker,
  ArtGenericTool,
} from './ToolCardSvgs';

export interface ToolCardArtProps {
  toolId: string;
  title?: string;
  className?: string;
}

export default function ToolCardArt({ toolId, title = 'Tool', className = '' }: ToolCardArtProps) {
  const config = TOOL_ILLUSTRATIONS[toolId] || {
    id: toolId,
    bgToken: 'var(--art-sand)',
    alt: `${title} visual preview`,
  };

  const renderArt = () => {
    switch (toolId) {
      case 'upi-qr-generator':
      case 'qr-code-generator':
        return <ArtUpiQr />;
      case 'exam-photo-resizer':
        return <ArtExamPhoto />;
      case 'passport-photo-maker':
        return <ArtPassportGrid />;
      case 'biodata-maker':
        return <ArtBiodata />;
      case 'age-calculator':
        return <ArtAgeCalculator />;
      case 'doc-to-pdf':
      case 'pdf-compressor':
        return <ArtDocToPdf />;
      case 'ats-checker':
      case 'recruiter-matcher':
        return <ArtAtsChecker />;
      case 'resume-builder':
        return <ArtResumeBuilder />;
      case 'pdf-editor':
      case 'pdf-suite':
      case 'word-to-pdf':
      case 'pdf-to-word':
        return <ArtPdfEditor />;
      case 'image-resizer':
      case 'file-converter':
      case 'hd-background-remover':
        return <ArtImageResizer />;
      case 'word-counter':
      case 'case-converter':
        return <ArtWordCounter />;
      case 'ai-humanizer':
        return <ArtAiHumanizer />;
      case 'invoice-generator':
        return <ArtInvoice />;
      case 'json-formatter':
      case 'json-to-ts':
      case 'playground':
      case 'dev-utils':
      case 'password-generator':
      case 'domain-checker':
      case 'og-preview':
      case 'bulk-mailer':
      case 'quiz-maker':
      case 'link-shortener':
        return <ArtJsonFormatter />;
      case 'diff-checker':
        return <ArtDiffChecker />;
      default:
        return <ArtGenericTool title={title} />;
    }
  };

  return (
    <div
      className={`w-full h-[130px] relative overflow-hidden flex items-center justify-center border-b-[1.5px] border-[var(--border)] transition-colors duration-150 ${className}`}
      style={{ backgroundColor: config.bgToken }}
    >
      <svg
        viewBox="0 0 300 130"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={config.alt}
        className="w-full h-full block"
      >
        {renderArt()}
      </svg>
    </div>
  );
}
