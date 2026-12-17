# AdSense review audit — 26 September 2026

## What the rejection establishes

The supplied email and screenshots show an account application rejected for general program-policy compliance. They do not name a specific violation. Only the account's Sites/Policy center details or Google's review can establish the actual reason. These changes correct observed defects; they cannot guarantee approval.

## Live checks before deployment

- Homepage, `/ads.txt`, `/robots.txt`, and `/sitemap.xml` returned HTTP 200 after the apex-to-www redirect.
- The homepage ownership meta tag and ads.txt use publisher `ca-pub-7211021479773356`. Confirm this is the publisher shown in the owner's account.
- Requests using Googlebot, AdsBot-Google, and Mediapartners-Google user-agent strings returned 200 and ownership metadata. This does not test requests from Google's IP addresses.
- Hosting redirects `toolout.online` to `www.toolout.online`, while canonicals and sitemap use the apex domain. Set Vercel's primary domain to the apex with www redirecting to it, or update canonical URLs consistently if www is preferred. Do not create reciprocal redirects. This mismatch is not a proven AdSense rejection cause.

## Defects corrected

- Removed a duplicate public ads.txt file that conflicted with the config-backed App Router endpoint.
- Removed fabricated live railway/PNR results and the unused service credential. The old URL now explains unavailability and links to official services; it is noindexed and removed from discovery. Revoke the old provider credential if it was real; deleting source does not revoke it or remove Git history.
- Removed unsupported ATS pass rates, comparisons, email-delivery claims, and false local-only processing statements. Added specific limitations and practical resume guidance.
- AI-writing outages now return an error instead of inserting invented achievements and metrics. The retained ATS fallback identifies itself as a text-only checklist, with no employer certification or layout verification claims.
- TeraBox failures no longer invent a video filename or present a share page as a successful download. This tool remains noindexed, outside the public directory, and excluded from ads.
- Privacy and contact text now explain Supabase contact/account storage and preference syncing, optional online AI processing, and advertising cookies.
- XML sitemap includes the public background-removal tool and excludes unavailable railway functionality.

## Verification and ads

Ownership verification is independent of serving advertisements. The server-rendered `google-adsense-account` meta tag and `/ads.txt` remain available. Choose the meta-tag or ads.txt method in AdSense.

Ad requests are disabled unless `NEXT_PUBLIC_ADSENSE_ENABLED=true` is explicitly set at build time. Do not set it until AdSense shows the site as Ready and the account's applicable consent message is configured. Use Google's certified consent setup where required; the repository does not invent a CMP ID or claim a custom banner meets that requirement.

Before enabling Auto ads, exclude `/login`, `/account`, `/auth/`, `/contact`, `/privacy`, `/terms`, `/sitemap`, unavailable tool pages, and error pages in AdSense. The code prevents loading on excluded initial routes, but a previously loaded Google script can survive client-side navigation; account-level exclusions are still required. A Tag Manager container can independently add tags: review its published tags too, since its account settings are not in this repository.

## Validation

- `npm.cmd run build`: production compilation, TypeScript, and static page generation.
- `node --test scripts/resume-api.test.mjs`: no fabricated writing on provider outage; honest ATS fallback; invalid/empty request rejection.
- Start the production server and run `node scripts/check-site.mjs`: all catalog links, public HTTP status, canonicals, indexability, structured data, publisher consistency, ads.txt, robots, and sitemap.
- Run the same checker against production after deployment: set `TOOLOUT_CHECK_URL=https://toolout.online`.
- Browser interaction/visual testing and signed-in AdSense access were unavailable in this session. Test exports, mobile navigation, and contact storage with your own data before declaring all workflows fully tested.

## Account steps after the fixes are live

1. Open AdSense → Sites → toolout.online and read the detailed issue, if present. Resolve any account-specific requirements not exposed by the supplied screenshot.
2. Confirm the publisher ID, public ownership method, and the live corrected pages. Confirm `support@toolout.online` is monitored and the contact form successfully stores a test submission.
3. Read the policies and confirm compliance only when accurate. Then use Resubmit/Request review. Google controls approval; do not interpret these checks as an approval or a certification of complete policy compliance.

Official references: [ownership methods](https://support.google.com/adsense/answer/7584263?hl=en), [site review guidance](https://support.google.com/adsense/answer/12176698?hl=en), [deceptive practices](https://support.google.com/publisherpolicies/answer/11185755?hl=en), [privacy disclosures](https://support.google.com/adsense/answer/1348695?hl=en), [consent requirements](https://support.google.com/adsense/answer/13554116?hl=en).

## Follow-up audit — 17 December 2026

Google's email still names no specific violation, so these are the defects found, not a confirmed reason.

Fixed in code:

- The AdSense loader was on every page, including sign-in, account, invoice workspace and 404 pages. It now loads only on the homepage, tool pages and blog articles. The ownership meta tag and `/ads.txt` stay site-wide.
- `/invoices`, `/clients`, `/org` and `/invite` were indexable with the homepage title and almost no text. They now send noindex, as do `/dashboard` and `/instagram`.
- `robots.txt` blocked pages that rely on noindex, so Google could not see the tag. Those blocks are removed.
- FAQ answers were missing from the HTML until clicked. They are now always present.
- PDF Suite, PDF Compressor, Word to PDF and PDF to Word shared nearly all their text. Each now has its own guide, including real limits.
- The PDF compressor reported at least 15% savings even when the file did not shrink. It now reports real sizes.
