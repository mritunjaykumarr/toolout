import React from 'react';

export interface ToolIllustrationConfig {
  id: string;
  bgToken: string; // e.g. 'var(--art-marigold)'
  alt: string;
}

export const TOOL_ILLUSTRATIONS: Record<string, ToolIllustrationConfig> = {
  'upi-qr-generator': {
    id: 'upi-qr-generator',
    bgToken: 'var(--art-marigold)',
    alt: 'UPI QR code with a ₹500 payment chip',
  },
  'exam-photo-resizer': {
    id: 'exam-photo-resizer',
    bgToken: 'var(--art-sage)',
    alt: 'Candidate passport photo with DOP date stamp and 20-50 KB verified checkmark',
  },
  'passport-photo-maker': {
    id: 'passport-photo-maker',
    bgToken: 'var(--art-sky)',
    alt: 'Grid sheet with 8 passport photos and scissor cut lines',
  },
  'biodata-maker': {
    id: 'biodata-maker',
    bgToken: 'var(--art-blush)',
    alt: 'Matrimonial and job biodata page preview with photo and details',
  },
  'age-calculator': {
    id: 'age-calculator',
    bgToken: 'var(--art-sand)',
    alt: 'Government job cut-off age calculator showing exact years, months and days',
  },
  'doc-to-pdf': {
    id: 'doc-to-pdf',
    bgToken: 'var(--art-mint)',
    alt: 'Aadhaar document compressed into a neat 100/200 KB PDF',
  },
  'ats-checker': {
    id: 'ats-checker',
    bgToken: 'var(--art-lilac)',
    alt: 'ATS resume audit card displaying 94% score and parsed sections',
  },
  'resume-builder': {
    id: 'resume-builder',
    bgToken: 'var(--art-sky)',
    alt: 'Two-column polished executive resume layout with clean sections',
  },
  'pdf-editor': {
    id: 'pdf-editor',
    bgToken: 'var(--art-sand)',
    alt: 'PDF document editor with pen signature overlay and highlight tools',
  },
  'qr-code-generator': {
    id: 'qr-code-generator',
    bgToken: 'var(--art-marigold)',
    alt: 'Custom vector QR code with scannable anchor targets',
  },
  'image-resizer': {
    id: 'image-resizer',
    bgToken: 'var(--art-mint)',
    alt: 'Image compression card showing 4.2 MB compressed down to 180 KB (-95%)',
  },
  'word-counter': {
    id: 'word-counter',
    bgToken: 'var(--art-blush)',
    alt: 'Real-time text stats showing word count, character metrics, and reading time',
  },
  'ai-humanizer': {
    id: 'ai-humanizer',
    bgToken: 'var(--art-stone)',
    alt: 'AI text rewriting split comparison turning robotic phrasing into natural prose',
  },
  'invoice-generator': {
    id: 'invoice-generator',
    bgToken: 'var(--art-marigold)',
    alt: 'Professional tax invoice template with line items, GST breakdown, and paid stamp',
  },
  'pdf-suite': {
    id: 'pdf-suite',
    bgToken: 'var(--art-sky)',
    alt: 'PDF Suite showing merge, split, rotate, and compress documents',
  },
  'recruiter-matcher': {
    id: 'recruiter-matcher',
    bgToken: 'var(--art-sage)',
    alt: 'Resume job matcher audit comparing key skills to role requirements',
  },
  'file-converter': {
    id: 'file-converter',
    bgToken: 'var(--art-sand)',
    alt: 'File format converter showing seamless JPG/PNG to WebP and PDF transformation',
  },
  'case-converter': {
    id: 'case-converter',
    bgToken: 'var(--art-blush)',
    alt: 'Text case switcher showing title case, camelCase, and UPPERCASE transformations',
  },
  'json-formatter': {
    id: 'json-formatter',
    bgToken: 'var(--art-lilac)',
    alt: 'Formatted and colorized JSON syntax tree with valid status badge',
  },
  'password-generator': {
    id: 'password-generator',
    bgToken: 'var(--art-stone)',
    alt: 'Secure randomized password generator with entropy strength indicator',
  },
  'diff-checker': {
    id: 'diff-checker',
    bgToken: 'var(--art-mint)',
    alt: 'Side-by-side file comparison with green additions and red deletions',
  },
  'domain-checker': {
    id: 'domain-checker',
    bgToken: 'var(--art-sky)',
    alt: 'Domain WHOIS and DNS lookup card showing registry status and active nameservers',
  },
  'og-preview': {
    id: 'og-preview',
    bgToken: 'var(--art-sand)',
    alt: 'Social media open graph card preview with title, image, and metadata',
  },
  'json-to-ts': {
    id: 'json-to-ts',
    bgToken: 'var(--art-lilac)',
    alt: 'JSON input converted directly into strong TypeScript interfaces',
  },
  'playground': {
    id: 'playground',
    bgToken: 'var(--art-marigold)',
    alt: 'HTML, CSS, and JS code editor with instant live browser canvas rendering',
  },
  'dev-utils': {
    id: 'dev-utils',
    bgToken: 'var(--art-stone)',
    alt: 'Developer toolbox showing UUID generator, Base64 encoder, and hash tools',
  },
  'bulk-mailer': {
    id: 'bulk-mailer',
    bgToken: 'var(--art-blush)',
    alt: 'Mail campaign dispatch dashboard with CSV contact sheet and delivery queue',
  },
  'pdf-compressor': {
    id: 'pdf-compressor',
    bgToken: 'var(--art-sky)',
    alt: 'PDF document compressor shrinking heavy PDFs down to lightweight web copies',
  },
  'word-to-pdf': {
    id: 'word-to-pdf',
    bgToken: 'var(--art-mint)',
    alt: 'Microsoft Word DOCX document converting into crisp standard PDF',
  },
  'pdf-to-word': {
    id: 'pdf-to-word',
    bgToken: 'var(--art-sand)',
    alt: 'PDF document converting into an editable Microsoft Word document',
  },
  'hd-background-remover': {
    id: 'hd-background-remover',
    bgToken: 'var(--art-sage)',
    alt: 'Product photo with cutout silhouette isolated cleanly against transparent checkerboard',
  },
  'quiz-maker': {
    id: 'quiz-maker',
    bgToken: 'var(--art-marigold)',
    alt: 'Multiple-choice quiz sheet with radio selections and instant score tally',
  },
  'link-shortener': {
    id: 'link-shortener',
    bgToken: 'var(--art-sky)',
    alt: 'Long URL shortening into clean toolout.online link with QR code pill',
  },
};
