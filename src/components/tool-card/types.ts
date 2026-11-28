export interface ToolIllustrationConfig {
  id: string;
  bgToken: string; // e.g. 'var(--art-marigold)'
  alt: string;
}

export const TOOL_ILLUSTRATIONS: Record<string, ToolIllustrationConfig> = {
  'upi-qr-generator': {
    id: 'upi-qr-generator',
    bgToken: 'var(--art-marigold)',
    alt: 'UPI QR code with a Rs 500 payment chip',
  },
  'exam-photo-resizer': {
    id: 'exam-photo-resizer',
    bgToken: 'var(--art-sage)',
    alt: 'Candidate passport photo with DOP date stamp and 34 KB verified checkmark',
  },
  'passport-photo-maker': {
    id: 'passport-photo-maker',
    bgToken: 'var(--art-sky)',
    alt: '4x6 grid sheet with 8 passport photos and dashed scissor cut lines',
  },
  'biodata-maker': {
    id: 'biodata-maker',
    bgToken: 'var(--art-blush)',
    alt: '1-page A4 matrimonial and job biodata layout with portrait frame and profile lines',
  },
  'age-calculator': {
    id: 'age-calculator',
    bgToken: 'var(--art-sand)',
    alt: 'Govt job age cut-off calculator showing 24 years, 8 months, and 14 days',
  },
  'doc-to-pdf': {
    id: 'doc-to-pdf',
    bgToken: 'var(--art-mint)',
    alt: '3.4 MB document compressed into a single PDF under 200 KB',
  },
  'ats-checker': {
    id: 'ats-checker',
    bgToken: 'var(--art-lilac)',
    alt: 'ATS resume audit dial showing 94 score with keyword and layout checks',
  },
  'resume-builder': {
    id: 'resume-builder',
    bgToken: 'var(--art-sky)',
    alt: 'Two-column executive resume layout ready for PDF export',
  },
  'pdf-editor': {
    id: 'pdf-editor',
    bgToken: 'var(--art-sand)',
    alt: 'PDF document annotation preview with highlight stroke and pen signature',
  },
  'qr-code-generator': {
    id: 'qr-code-generator',
    bgToken: 'var(--art-marigold)',
    alt: 'Custom branded SVG QR code studio preview for URLs and links',
  },
  'image-resizer': {
    id: 'image-resizer',
    bgToken: 'var(--art-mint)',
    alt: 'Landscape photo compressed from 4.2 MB down to 180 KB (-95%)',
  },
  'word-counter': {
    id: 'word-counter',
    bgToken: 'var(--art-blush)',
    alt: 'Document notebook with real-time 1,248 words and 5.2 min read time counters',
  },
  'ai-humanizer': {
    id: 'ai-humanizer',
    bgToken: 'var(--art-stone)',
    alt: 'Split comparison rewriting robotic AI draft into natural 100% human prose',
  },
  'invoice-generator': {
    id: 'invoice-generator',
    bgToken: 'var(--art-marigold)',
    alt: 'Itemized GST invoice sheet stamped Paid',
  },
  'pdf-suite': {
    id: 'pdf-suite',
    bgToken: 'var(--art-sky)',
    alt: 'Multi-page PDF toolkit combining merge, split, and sign sheets',
  },
  'recruiter-matcher': {
    id: 'recruiter-matcher',
    bgToken: 'var(--art-sage)',
    alt: 'Resume compared against job description showing 88% skill match',
  },
  'file-converter': {
    id: 'file-converter',
    bgToken: 'var(--art-sand)',
    alt: 'Local file converter transforming PNG files directly to WebP format',
  },
  'case-converter': {
    id: 'case-converter',
    bgToken: 'var(--art-blush)',
    alt: 'Text case converter switching between hello world, Title Case, and UPPER_CASE',
  },
  'json-formatter': {
    id: 'json-formatter',
    bgToken: 'var(--art-lilac)',
    alt: 'Formatted JSON object card with syntax highlighting and VALID badge',
  },
  'password-generator': {
    id: 'password-generator',
    bgToken: 'var(--art-stone)',
    alt: 'Password generator displaying high-entropy key and green STRONG meter',
  },
  'diff-checker': {
    id: 'diff-checker',
    bgToken: 'var(--art-mint)',
    alt: 'Side-by-side code diff comparison highlighting deleted and added lines',
  },
  'domain-checker': {
    id: 'domain-checker',
    bgToken: 'var(--art-sky)',
    alt: 'Domain WHOIS and DNS record lookup card showing active nameserver details',
  },
  'og-preview': {
    id: 'og-preview',
    bgToken: 'var(--art-sand)',
    alt: 'Social Open Graph share card preview with image banner and link title',
  },
  'json-to-ts': {
    id: 'json-to-ts',
    bgToken: 'var(--art-lilac)',
    alt: 'JSON payload converted into a typed TypeScript interface block',
  },
  'playground': {
    id: 'playground',
    bgToken: 'var(--art-marigold)',
    alt: 'Split HTML/CSS code pane paired with live interactive browser preview',
  },
  'dev-utils': {
    id: 'dev-utils',
    bgToken: 'var(--art-stone)',
    alt: 'Developer utility trio featuring UUID v4, Base64, and SHA-256 generator cards',
  },
  'bulk-mailer': {
    id: 'bulk-mailer',
    bgToken: 'var(--art-blush)',
    alt: 'CSV contact spreadsheet feeding personalised emails with SENT confirmation',
  },
  'pdf-compressor': {
    id: 'pdf-compressor',
    bgToken: 'var(--art-sky)',
    alt: 'PDF compressor squeezing an 8.5 MB document down to 420 KB',
  },
  'word-to-pdf': {
    id: 'word-to-pdf',
    bgToken: 'var(--art-mint)',
    alt: 'DOCX document converted smoothly into a portable PDF file',
  },
  'pdf-to-word': {
    id: 'pdf-to-word',
    bgToken: 'var(--art-sand)',
    alt: 'PDF document extracted into an editable DOCX file',
  },
  'hd-background-remover': {
    id: 'hd-background-remover',
    bgToken: 'var(--art-sage)',
    alt: 'Before and after background removal isolating portrait over transparency grid',
  },
  'quiz-maker': {
    id: 'quiz-maker',
    bgToken: 'var(--art-marigold)',
    alt: 'Multiple-choice quiz card with four options and option B ticked green',
  },
  'link-shortener': {
    id: 'link-shortener',
    bgToken: 'var(--art-sky)',
    alt: 'Long URL shortened into compact toolout.online/s/go chip alongside mini QR',
  },
};
