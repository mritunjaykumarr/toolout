# Research, measurement and growth roadmap

Research date: 13 October 2026. These are opportunity hypotheses, not measured keyword volumes or low-competition claims. No Search Console, GA4, paid keyword database or backlink account was connected. Search results establish competing offers and intent vocabulary, not ToolOut demand or expected traffic.

## Observed competitors and implications

- [iLoveIMG compression](https://www.iloveimg.com/compress-image) puts image selection and batch compression first. ToolOut's current single-image workflow should compete on transparent format controls and practical instructions; batch parity is not established.
- [Squoosh's official project](https://github.com/GoogleChromeLabs/squoosh) describes browser-based compression with multiple codecs. Local processing alone is not a unique differentiator. ToolOut should demonstrate a useful end-to-end task, such as preparing a photo and combining it into a PDF, with real output measurements.
- [Sapiens word counter](https://getsapiens.com/tools/word-counter) presents counts and reading time together. [WordCountPro](https://wordcountpro.com/) presents live word, character and timing estimates. ToolOut needs clear counting rules and a revision workflow, rather than merely another count widget.
- [JSONFYI](https://www.jsonfyi.com/) advertises validation, line/column errors, tree exploration and additional JSON tools. ToolOut already has formatting and a tree; source inspection found native-number precision limitations. Accurate examples and explicit limits are more useful than unsupported superiority claims.

These are feature/content observations from public search results, not runtime speed tests, independent privacy audits or traffic estimates. No competitor text or assets were copied. Competitor page-speed and backlink measurements remain unavailable.

## Keyword-to-URL map

All URLs below stay on their existing canonical page; do not create separate pages for every synonym or file-size number. The complete catalog-wide hypothesis map is in `tool-inventory.json`.

| Primary query hypothesis | Related queries / intent | Existing URL | Evidence / content gap | Next action | Priority / confidence |
|---|---|---|---|---|---|
| compress image online | resize JPG; convert PNG to WebP; local image processing | /tools/image-resizer | iLoveIMG/Squoosh demonstrate established task-based offers; ToolOut had unverified percentage promises and no limits | Publish tested output examples and supported-format limits; verify mobile downloads | High / medium intent confidence; demand unknown |
| word counter online | character count with spaces; speaking time; Hindi word count | /tools/word-counter | Competitors combine counts/timing; ToolOut dropped non-Latin words | Unicode fix and transparent counting example implemented; test with users' actual draft formats | High / medium |
| JSON formatter validator | trailing comma JSON error; minify JSON; format JSON locally | /tools/json-formatter | Many competitors emphasize syntax errors/tree views; ToolOut had weak precision disclosure | Worked invalid/valid example and limitations implemented; improve deep-input handling next | High / medium |
| resize exam photo to KB | signature dimensions; name and date on photo | /tools/exam-photo-resizer | Product matches a specific application problem, but current official requirements unverified | Verify each preset against current notice, record notice date and link, then publish examples | High / low until requirements verified |
| merge PDF online | combine PDFs; extract PDF pages; images to PDF | /tools/pdf-suite | Existing functions and tab shortcuts; format-fidelity testing incomplete | Test representative output PDFs; one canonical page for related tabs | Medium / low demand confidence |
| free MCQ quiz maker | timed quiz; automatic scoring; share quiz link | /tools/quiz-maker | Source implements Supabase workflow; no live authenticated QA | Test teacher/participant isolation and lifecycle before campaigns | Medium / low until integration verified |
| edit PDF online | annotate PDF; sign PDF; add text | /tools/pdf-editor | Existing editor; overlay redaction claims were misleading | Promote only tested annotation/signature functions; never claim secure redaction | Medium / high confidence in limitation |
| convert audio to WAV | browser audio conversion; supported media to WAV | /tools/file-converter | Actual encoder produces PCM WAV; MP3 output was mislabeled | Test WAV RIFF header and playback with browser-decodable inputs | Medium / low demand confidence |

Demand validation: export 28-day Search Console query/page data, filter by existing landing pages, record impressions/clicks/CTR, then compare another 28-day period and prior-year seasonality when available. Separate branded queries. A rank tracker or Keyword Planner volume is optional; leave difficulty and volume blank until measured. Prioritize demonstrated impressions plus poor task completion over speculative broad keywords.

## Editorial backlog

These are plans, not published articles. The three short guides embedded below existing workspaces are the only new editorial content published locally in this change. No mass-generated guide URLs were added.

| Guide | Audience / problem / intent | Original evidence and outline | Supporting links | Update trigger |
|---|---|---|---|---|
| Resize pixels versus reduce KB | Applicants and creators confused by a size rejection; troubleshooting | Use three owner-created photos; record dimensions, source/output bytes and visual crop. Explain pixels → format → quality → inspect output. Include failed exact-size attempts. Verify browser Canvas behavior against MDN. | image-resizer; exam-photo-resizer; doc-to-pdf | Encoder/UI changes; official form limits change |
| Why two word counters disagree | Students/writers checking an assignment limit; explanation | Publish sanitized examples with hyphens, punctuation, Hindi text and emoji; show ToolOut's actual counts and whitespace rules. Explain timing assumptions and compare against the receiving system's own rules. | word-counter; case-converter; diff-checker | Counting algorithm changes |
| Fix invalid JSON without changing identifiers | Developers dealing with parse errors; troubleshooting | Original valid/invalid examples for commas, quotes, large numeric IDs and duplicate keys. Verify with native JS parser and ECMAScript/JSON references. Walk through validation → precision check → format → export. | json-formatter; json-to-ts; diff-checker | Parser/runtime or feature changes |
| Prepare and test a classroom quiz | Teachers and trainers; how-to | Use synthetic questions and two test accounts. Document create → preview → publish → attempt → scoring → delete, verifying authorization boundaries and answer secrecy. | quiz-maker; privacy | Quiz settings, RLS or retention changes |
| PDF overlay versus redaction | Document users; safety/limitations explanation | Use a synthetic PDF and demonstrate retained selectable text under an overlay. Explain what the tool actually exports; do not claim compliance or secure removal. Have implementation/security review before publishing. | pdf-editor; privacy | PDF save implementation changes |

## Distribution plan — drafts only, no messages sent

| Target category | Relevance / value offered | Manual approach and follow-up |
|---|---|---|
| Developer communities | Reproducible JSON edge-case examples and transparent parser limits | Read each community's current self-promotion rules. Share the useful example where permitted; respond to technical feedback. No repeated link drops. |
| Design/creator educators | Original image-size comparison and photo-to-PDF workflow | Offer an editable demonstration using owned images. One individually relevant invitation after owner approval; stop if declined. |
| Teacher/trainer resource editors | Tested quiz workflow and clear account/privacy expectations | Offer a synthetic classroom demo after RLS checks. Ask whether a reviewed resource would help their readers; no bulk outreach. |
| Curated tool directories | Working tool with clear limitations and privacy documentation | Select directories that actually review tools, verify current rules and fees, prepare accurate descriptions. Submit only with separate authorization; never automate mass listings. |
| Existing users' feedback | Discover real failed tasks and useful missing formats | Existing Feedback link routes to contact. Review voluntarily submitted issues, prioritize recurring problems, and ask permission before quoting anyone publicly. |

Outreach draft for owner review: “I made a short demonstration of [specific task] using synthetic inputs, including where the tool fails and how to check the output. It may be useful for your [specific resource]. Would you like to review the example?” Replace placeholders with genuine relevance. Follow up once only if appropriate; no purchased links, fake accounts, automated posting or review solicitation.

## Measurement contract

Existing GTM is preserved. New dataLayer payloads contain only `event` and `tool_id`. No filenames, text, document contents, errors, user IDs or query parameters are added. No separate analytics SDK or credentials were introduced.

- Image resizer: `tool_opened` once per mount; `file_upload_started` means accepted local file selection (no server upload); `tool_processing_completed` once after the first successful encode of each selected file; validation/decode/encode failures use `tool_processing_failed`; `output_downloaded` means a valid download action was dispatched, not proof the browser saved a file.
- Word counter: `tool_opened` once per mount; `tool_processing_completed` once per mounted workspace after nonempty word input has been analyzed; TXT selection/failure and download action are tracked. Editing each character does not inflate completion counts.
- No global event on every button, no success from invalid input or an initial demo. Other tools need individual success-path instrumentation after runtime verification. `related_tool_opened` is not yet instrumented; click delegation risks collecting dynamic/private URLs unless carefully scoped.
- Owner must inspect GTM consent configuration, add GA4 custom-event mappings and the `tool_id` dimension, filter local/test traffic, and verify deduplication in Preview/DebugView. Delivery is not proven merely by a dataLayer push. Do not send UPI/quiz/short-link query parameters through analytics; review existing automatic page-location collection.

Weekly scorecard (currently **unknown**, not zero): organic clicks, impressions, CTR, cautiously interpreted average position, indexed important URLs, organic landing pages, engaged sessions, returning visitors, qualified referrals and referring-domain quality. After event setup, add successful completions, failure rate and download actions by tool. Deduplicate sessions appropriately; a validation failure is not necessarily a failed session. Track monetization only if it exists and is authorized.

Field CWV targets: p75 LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1. No field dataset was available. Record mobile/desktop separately; Lighthouse is laboratory data and cannot establish field INP or a traffic increase. First-party decoded initial-script bytes are recorded separately in asset reports.

## 30 / 60 / 90 days after an approved deployment

**Days 1–30:** complete browser/mobile, download, malformed-file and authenticated QA; resolve the existing lint backlog; review auth proxy activation. Deploy only after owner approval. Confirm host redirects, robots, sitemap and private headers again. In Search Console, inspect homepage plus priority tools, submit the canonical sitemap and export a baseline. Configure consent-aware event mappings. Publish at most two fully tested demonstrations from the backlog. Review failures weekly.

**Days 31–60:** select two landing pages using actual impressions, CTR and completion data. Improve their specific failed workflows, examples and related links. Gather opt-in user feedback. Measure mobile laboratory performance on the same device/profile before and after changes. Assess real field CWV when enough data accumulates. Begin a few individually relevant resource-editor conversations only with owner authorization.

**Days 61–90:** compare equal observation windows and seasonal context. Expand only formats or guides backed by repeated requests and successful test results. Consider batch images only if users need it and bounded-memory tests pass. Consolidate overlapping intents instead of publishing file-size keyword variants. Review referrals for relevance and engagement, not raw backlink count. Maintain a changelog linking every experiment to its evidence and result; pause unsuccessful distribution work.

## Required external access

Search Console read/export and sitemap submission; GA4/GTM read/configuration and consent review; hosting configuration/deployment approval; a synthetic Supabase test workspace/accounts for quiz/auth/short-link QA; Gmail test account only if mail integration is to be exercised; browser/mobile execution; current exam notices; owner authorization before any external submissions or outreach. No deployment, DNS change, paid service, account creation, form submission or message send was performed.
