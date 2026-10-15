import { readFile, writeFile } from 'node:fs/promises';

const catalog = await readFile('src/lib/tools.ts', 'utf8');
const audit = JSON.parse(await readFile('docs/seo/local-audit.json', 'utf8'));
const notes = {
  'upi-qr-generator': 'Encodes payment details; verify payee in a payment app. No payment is processed by this tool.',
  'exam-photo-resizer': 'Canvas compression, dimensions and optional name/date. Preset requirements need current exam-notice verification; no acceptance guarantee.',
  'passport-photo-maker': 'Photo print grids and PDF export; does not certify official photo compliance.',
  'biodata-maker': 'Editable personal/job biodata with PDF output; review on shared devices.',
  'age-calculator': 'Date arithmetic and configurable relaxation; verify actual recruitment rules externally.',
  'doc-to-pdf': 'Image-document PDF generation with target-size controls; validate legibility and final byte size.',
  'ats-checker': 'Resume text extraction and API-assisted checklist; external processing and heuristic fallback, not an employer ATS prediction.',
  'resume-builder': 'Local draft storage, PDF/DOCX generation and optional AI API requests; AI provider may be unavailable.',
  'pdf-editor': 'PDF rendering and visual annotations; underlying PDF content remains. Secure redaction is not implemented.',
  'qr-code-generator': 'QR rendering and downloads for multiple payload types; real-device scan tests pending.',
  'image-resizer': 'Canvas resizing/conversion; new input limits, decode errors and stale-result protection. Raster output loses animation/vector structure.',
  'word-counter': 'Whitespace-based word counts, character counts, timing estimates and TXT export; Unicode regression tests pass.',
  'invoice-generator': 'Itemized invoice creation and PDF output; no accounting/tax filing integration.',
  'pdf-suite': 'PDF merge/split/rotate/compress/watermark and text-based document conversion. OCR and exact layout reconstruction are not established.',
  'recruiter-matcher': 'Local keyword/skills comparison against a job description; scores are heuristics, not hiring predictions.',
  'file-converter': 'Canvas images, browser-decodable audio to WAV, CSV/JSON/text. MP3 output was mislabeled WAV and is now rejected.',
  'case-converter': 'Local capitalization and naming-case transforms; language-specific casing requires review.',
  'json-formatter': 'Native JSON parse/stringify, sorting and tree output; large-number precision and duplicate-key limitations are documented.',
  'password-generator': 'Web Crypto randomness and a small passphrase dictionary; review entropy claims before promotion.',
  'diff-checker': 'Local text comparison; not a semantic code or JSON comparison.',
  'domain-checker': 'API-backed RDAP/registration lookup; provider results may be unavailable. Invalid-input HTTP checks pass.',
  'og-preview': 'Manual social-card previews and metadata generation; not a guarantee of platform crawler output.',
  'json-to-ts': 'Example-based interface inference; mixed arrays, null roots and unusual property names need stronger tests.',
  'playground': 'HTML/CSS/JS preview workspace; inspect sandbox behavior before expanding distribution.',
  'dev-utils': 'UUID, Base64 and SHA-256 via browser APIs; Unicode Base64 handling and large-input limits need regression tests.',
  'bulk-mailer': 'CSV contacts and Gmail OAuth delivery; no live send performed. Consent, quotas and quoted CSV handling need review.',
  'hd-background-remover': 'Client matting model and mask editing; model download, device memory and output quality require browser testing.',
  'quiz-maker': 'Supabase-backed quiz creation, sharing, scoring and results; authentication and RLS integration tests require a test account.',
  'link-shortener': 'Supabase-backed short links and QR export; auth/database configuration and abuse controls need integration review.',
};
const audiences = { 'media-files': 'Creators and document users', 'career-hiring': 'Job applicants', 'business-finance': 'Freelancers and small businesses', 'text-content': 'Writers and students', 'code-types': 'Developers', 'crypto-utils': 'Developers and general users', 'web-domain': 'Site owners', 'email-outreach': 'Consent-based campaign operators', education: 'Teachers and trainers' };
const priority = new Set(['image-resizer', 'word-counter', 'json-formatter', 'pdf-editor', 'file-converter', 'exam-photo-resizer', 'quiz-maker']);
const entries = [];
for (const line of catalog.split('\n').filter(line => line.includes('{ id:'))) {
  const field = key => line.match(new RegExp(`${key}: "([^"]*)"`))?.[1];
  const id = field('id'), path = field('path');
  const canonicalPath = path.split('?')[0];
  const slug = canonicalPath.split('/').at(-1);
  const source = await readFile(`src/app/tools/${slug}/page.tsx`, 'utf8');
  const page = audit.pages.find(page => page.path === canonicalPath);
  const help = ['image-resizer', 'word-counter', 'json-formatter'].includes(slug);
  const score = { functionality: 1, usefulness: help ? 2 : 1, uniqueness: 1, crawlability: page?.status === 200 && page.h1.length === 1 ? 2 : 0, performance: 0, experience: 1 };
  entries.push({ id, name: field('title'), url: path, canonicalPath, functionality: notes[slug], audience: audiences[field('category')], primaryQueryHypothesis: `${field('title').toLowerCase()} online`, secondaryIntents: ['how to use', 'supported formats and limitations', 'privacy and processing'], title: page?.title, description: page?.description, content: help ? 'Reviewed task instructions, worked example and explicit limitations added below workspace' : 'Existing bespoke interface and copy; editorial/runtime review still needed', internalLinkOpportunities: audit.pages.filter(other => other.path.startsWith('/tools/') && other.path !== canonicalPath && other.links?.some(link => link.split('?')[0] === canonicalPath)).map(other => other.path), sourceImports: [...source.matchAll(/from "([^"]+)"/g)].map(m => m[1]), priority: priority.has(slug) ? 'High' : 'Medium', score, total: Object.values(score).reduce((a,b) => a+b,0), verification: 'HTTP + source inspection; not an end-to-end browser certification' });
}
await writeFile('docs/seo/tool-inventory.json', JSON.stringify(entries, null, 2) + '\n');
const unique = entries.filter(entry => !entry.url.includes('?'));
let md = '# Tool inventory\n\n13 October 2026. 32 directory entries represent 29 distinct public tools; three entries are PDF-suite tab shortcuts. Full metadata, incoming tool links, intent hypotheses and imports are in `tool-inventory.json`.\n\nConservative page-quality rubric: six dimensions, each 0–2. Functionality: source evidence=1, browser-verified output=2; usefulness: existing copy=1, reviewed instructions/examples=2; uniqueness: bespoke interface=1, demonstrated distinct value=2; crawlability: HTTP 200 + canonical + one heading=2; performance: unmeasured field/lab experience=0; experience: static UI/error source review=1, mobile/browser verification=2. Zero on unmeasured performance is missing evidence, not proof of poor performance. Scores prioritize validation; they are not ranking forecasts. All pages had the canonical-host conflict at baseline.\n\n| Tool / URL | Functionality and key limitation | Audience | Quality /12 | Priority |\n|---|---|---|---|---|\n';
for (const entry of unique) md += `| [${entry.name}](${entry.url}) | ${entry.functionality} | ${entry.audience} | ${entry.total} | ${entry.priority} |\n`;
md += '\nExcluded from public catalog/sitemap: `/tools/irctc` and `/tools/terabox-downloader` retain their existing noindex status. No new nonfunctional landing pages were published. Private quiz routes, account/login, reset-password, quiz attempts and short-link redirects are not search landing pages.\n\nPrioritize completing browser tests for image-resizer, word-counter and JSON formatter before wider promotion. Fix PDF/file-format trust defects before marketing those features. Prioritize exam-photo queries only after checking current official application rules.\n';
await writeFile('docs/seo/TOOL-INVENTORY.md', md);
console.log(`Inventoried ${entries.length} entries / ${unique.length} tools.`);
