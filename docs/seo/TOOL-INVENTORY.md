# Tool inventory

13 October 2026. 32 directory entries represent 29 distinct public tools; three entries are PDF-suite tab shortcuts. Full metadata, incoming tool links, intent hypotheses and imports are in `tool-inventory.json`.

Conservative page-quality rubric: six dimensions, each 0–2. Functionality: source evidence=1, browser-verified output=2; usefulness: existing copy=1, reviewed instructions/examples=2; uniqueness: bespoke interface=1, demonstrated distinct value=2; crawlability: HTTP 200 + canonical + one heading=2; performance: unmeasured field/lab experience=0; experience: static UI/error source review=1, mobile/browser verification=2. Zero on unmeasured performance is missing evidence, not proof of poor performance. Scores prioritize validation; they are not ranking forecasts. All pages had the canonical-host conflict at baseline.

| Tool / URL | Functionality and key limitation | Audience | Quality /12 | Priority |
|---|---|---|---|---|
| [UPI QR Code Generator](/tools/upi-qr-generator) | Encodes payment details; verify payee in a payment app. No payment is processed by this tool. | Freelancers and small businesses | 6 | Medium |
| [Govt Exam Photo & Signature Resizer](/tools/exam-photo-resizer) | Canvas compression, dimensions and optional name/date. Preset requirements need current exam-notice verification; no acceptance guarantee. | Job applicants | 6 | High |
| [Passport Photo Grid Sheet](/tools/passport-photo-maker) | Photo print grids and PDF export; does not certify official photo compliance. | Creators and document users | 6 | Medium |
| [Matrimonial & Job Biodata Maker](/tools/biodata-maker) | Editable personal/job biodata with PDF output; review on shared devices. | Job applicants | 6 | Medium |
| [Govt Job Age Calculator](/tools/age-calculator) | Date arithmetic and configurable relaxation; verify actual recruitment rules externally. | Job applicants | 6 | Medium |
| [Document to 100/200KB PDF](/tools/doc-to-pdf) | Image-document PDF generation with target-size controls; validate legibility and final byte size. | Creators and document users | 6 | Medium |
| [AI ATS Resume Checker](/tools/ats-checker) | Resume text extraction and API-assisted checklist; external processing and heuristic fallback, not an employer ATS prediction. | Job applicants | 6 | Medium |
| [ATS Resume Builder](/tools/resume-builder) | Local draft storage, PDF/DOCX generation and optional AI API requests; AI provider may be unavailable. | Job applicants | 6 | Medium |
| [PDF Editor](/tools/pdf-editor) | PDF rendering and visual annotations; underlying PDF content remains. Secure redaction is not implemented. | Creators and document users | 6 | High |
| [QR Code Studio](/tools/qr-code-generator) | QR rendering and downloads for multiple payload types; real-device scan tests pending. | Creators and document users | 6 | Medium |
| [Image Compressor](/tools/image-resizer) | Canvas resizing/conversion; new input limits, decode errors and stale-result protection. Raster output loses animation/vector structure. | Creators and document users | 7 | High |
| [Word Counter](/tools/word-counter) | Whitespace-based word counts, character counts, timing estimates and TXT export; Unicode regression tests pass. | Writers and students | 7 | High |
| [Invoice Generator](/tools/invoice-generator) | Itemized invoice creation and PDF output; no accounting/tax filing integration. | Freelancers and small businesses | 6 | Medium |
| [PDF Suite](/tools/pdf-suite) | PDF merge/split/rotate/compress/watermark and text-based document conversion. OCR and exact layout reconstruction are not established. | Creators and document users | 6 | Medium |
| [Resume Matcher](/tools/recruiter-matcher) | Local keyword/skills comparison against a job description; scores are heuristics, not hiring predictions. | Job applicants | 6 | Medium |
| [File Converter](/tools/file-converter) | Canvas images, browser-decodable audio to WAV, CSV/JSON/text. MP3 output was mislabeled WAV and is now rejected. | Creators and document users | 6 | High |
| [Case Converter](/tools/case-converter) | Local capitalization and naming-case transforms; language-specific casing requires review. | Writers and students | 6 | Medium |
| [JSON Formatter](/tools/json-formatter) | Native JSON parse/stringify, sorting and tree output; large-number precision and duplicate-key limitations are documented. | Developers | 7 | High |
| [Password Generator](/tools/password-generator) | Web Crypto randomness and a small passphrase dictionary; review entropy claims before promotion. | Developers and general users | 6 | Medium |
| [Diff Checker](/tools/diff-checker) | Local text comparison; not a semantic code or JSON comparison. | Developers | 6 | Medium |
| [Domain Checker](/tools/domain-checker) | API-backed RDAP/registration lookup; provider results may be unavailable. Invalid-input HTTP checks pass. | Site owners | 6 | Medium |
| [Social Preview](/tools/og-preview) | Manual social-card previews and metadata generation; not a guarantee of platform crawler output. | Site owners | 6 | Medium |
| [JSON to TypeScript](/tools/json-to-ts) | Example-based interface inference; mixed arrays, null roots and unusual property names need stronger tests. | Developers | 6 | Medium |
| [Code Playground](/tools/playground) | HTML/CSS/JS preview workspace; inspect sandbox behavior before expanding distribution. | Developers | 6 | Medium |
| [Developer Utilities](/tools/dev-utils) | UUID, Base64 and SHA-256 via browser APIs; Unicode Base64 handling and large-input limits need regression tests. | Developers and general users | 6 | Medium |
| [Bulk Mailer](/tools/bulk-mailer) | CSV contacts and Gmail OAuth delivery; no live send performed. Consent, quotas and quoted CSV handling need review. | Consent-based campaign operators | 6 | Medium |
| [HD Background Remover](/tools/hd-background-remover) | Client matting model and mask editing; model download, device memory and output quality require browser testing. | Creators and document users | 6 | Medium |
| [MCQ Quiz Maker](/tools/quiz-maker) | Supabase-backed quiz creation, sharing, scoring and results; authentication and RLS integration tests require a test account. | Teachers and trainers | 6 | High |
| [URL Shortener](/tools/link-shortener) | Supabase-backed short links and QR export; auth/database configuration and abuse controls need integration review. | Site owners | 6 | Medium |

Excluded from public catalog/sitemap: `/tools/irctc` and `/tools/terabox-downloader` retain their existing noindex status. No new nonfunctional landing pages were published. Private quiz routes, account/login, reset-password, quiz attempts and short-link redirects are not search landing pages.

Prioritize completing browser tests for image-resizer, word-counter and JSON formatter before wider promotion. Fix PDF/file-format trust defects before marketing those features. Prioritize exam-photo queries only after checking current official application rules.
