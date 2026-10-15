# ToolOut implementation plan — 13 October 2026

Baseline: clean Git working tree; Next 16.3.4 App Router, React 19, TypeScript, Tailwind 4. Public route metadata lives in server layouts around client tool workspaces. Supabase supplies authentication, saved quizzes and short links; Firebase/Gmail OAuth and OpenRouter integrations also exist. No CMS is present. Existing GTM container: GTM-WR2JRSP7. Do not install a second analytics provider.

Production evidence: `production-baseline.json`; existing `check-site.mjs` passes 35 public pages and 32 directory links, but warns about hostname disagreement. HTTP apex redirects 308 to www, then returns 200. Important content is in response HTML. Invalid tool slug is already 404. `/tools` is 404. No Search Console, GA reporting, backlink or field-performance account data has been retrieved; all growth metrics are unknown.

| Priority | Evidence / affected files | Impact | Implementation / verification |
|---|---|---|---|
| High | Production redirects to www; all layouts, sitemap and schema use apex | Conflicting canonical signals, avoidable redirects | Align public URLs with verified www host; regression-check every sitemap route |
| High | Quiz edit/results inherit indexable landing-page metadata; edit shell returns 200 | Crawlable private workflow shells with misleading canonical | Dedicated noindex dynamic layout; verify headers/metadata without accessing user data |
| High | next.config applies public cache rules to every tool path; unhashed assets cached immutable for a year | Unsafe future caching scope, stale assets after updates | Let Next control page caching; explicitly private dynamic workflows; revalidate unhashed assets |
| High | Image compressor has no size/pixel limits or image decode failure handler | Memory exhaustion, stale output, unusable malformed inputs | Bound inputs/output, clear invalid results, ignore stale work, provide recovery; unit and browser checks |
| Medium | PDF editor FAQ schema claims GDPR/confidentiality compliance not established by source | Misleading structured data | Remove unverified FAQ schema; retain software and breadcrumb schema |
| Medium | Manual sitemap duplicates catalog; /tools missing | Catalog drift and dead entry point | Derive canonical tool paths from existing catalog; server-render /tools directory |
| Medium | Word counter / image compressor lack practical worked instructions | Weak task guidance | Add source-verified explanations, limitations and contextual links below workspace |
| Medium | No meaningful tool events in inspected priority tools | Cannot measure successful use | Extend existing dataLayer with allowlisted events, no user content; completion only after real processing |
| Medium | Existing checker misses duplicate titles, h1s, unknown routes, private metadata and schema IDs | Regressions escape existing checks | Extend lightweight HTTP and unit tests; keep production-account checks manual |
| Low | No shared error recovery or branded 404 | Poor recovery | Add error and not-found boundaries using installed Next documentation |

Change groups: (1) metadata/caching/routing and SEO tests; (2) image handling, priority content and event instrumentation; (3) evidence-based inventory, research/measurement/distribution roadmap and full verification. Existing dependencies suffice. Preserve styling, auth, API behavior and user files. No deployment, external submission or outreach is authorized by this plan.

Performance baseline is HTTP bytes/timing only, not a Lighthouse score or field CWV. Do not use one cached HTTP request to claim a speed improvement. Run available build, lint, TypeScript and existing API tests; disclose existing failures.
