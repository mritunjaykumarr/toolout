# ToolOut launch and growth notes

## AdSense verification

The site uses the existing publisher account `ca-pub-7211021479773356`. The ownership meta tag and ad loader in the document head, ad slots, and `/ads.txt` now share `src/lib/site-config.ts`.

1. Deploy this version to `https://toolout.online`.
2. Confirm the publisher ID matches **your** AdSense account. Change `src/lib/site-config.ts` if the account provides a different ID.
3. Open `/ads.txt` publicly. It must return HTTP 200 with `google.com, pub-7211021479773356, DIRECT, f08c47fec0942fa0`.
4. In AdSense, open **Sites → toolout.online**, complete the offered ownership-verification method, and request review. The source code cannot confirm account ownership or approve the site.
5. Configure the appropriate Google-certified consent message in AdSense **Privacy & messaging** before serving ads to applicable regional traffic. No consent-platform ID has been invented or inserted in this repository.
6. Confirm that `support@toolout.online` is a mailbox you monitor. The contact form opens a real email draft; it does not claim delivery.

Verification and site approval are separate. Google evaluates accessibility, original value, navigation, and policy compliance. A publisher script or ads.txt record alone does not establish approval.

Sources: [Google site verification and review guidance](https://support.google.com/adsense/answer/12176698?hl=en), [Google consent requirements](https://support.google.com/adsense/answer/13554116?hl=en).

## Search and traffic

The landing-page directory is prerendered, including real tool links and descriptions. Only URL-filter synchronization is behind a small Suspense boundary. Tool pages retain their individual canonicals. Unsupported review counts and the site-wide repeated FAQ schema were removed. Sitemap modification dates are no longer regenerated on every build without a content change.

After deploying:

- Verify the domain in Google Search Console; the existing `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` setting supports a meta tag. Submit `https://toolout.online/sitemap.xml` and inspect the homepage and your strongest tool pages.
- Start with five useful search intents: PDF editing, image compression, application photo resizing, resume building, and word counting. Check indexed status and impressions before making assumptions about ranking.
- Add tested examples and original walkthroughs to the relevant tool pages. Explain input requirements, output limits, common failures, and recovery steps. Keep exam-specific requirements aligned with the current official notice.
- Review Search Console queries weekly. Improve titles and descriptions for pages receiving impressions but few clicks. Fix pages that fail to load or complete a task.
- Use the existing Tag Manager container to measure tool opens and successful output actions without collecting file contents, typed text, email addresses, or resume information. No analytics-account access was available to establish a traffic baseline here.
- Share specific useful tools in relevant communities where promotion is allowed. Avoid bought traffic and click incentives.

Use a four-week baseline, then compare impressions, organic clicks, and completed tasks over the next four weeks. The redesign supplies a better discovery and retention foundation; it cannot guarantee a particular traffic increase.

Reference: [Google SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide).

## Runtime and security

- Rotate the OpenRouter credential previously committed in `src/app/api/ai-resume/route.ts`. Set `OPENROUTER_API_KEY` securely in the deployment environment; its literal fallback has been removed. Removing it from the working tree does not revoke the old credential or erase Git history.
- Run `npm run build` before deployment. This project fetches Google fonts during the build and needs network access.
- GSAP animates the landing hero; Framer Motion handles card and collection transitions. Both respect reduced-motion preferences. No looping animation or scroll interception is used.
- Test the PDF font picker with a loaded document: edit text, open the font menu near each edge, search/select a font, press Escape, and repeat on mobile. The menu is portaled outside clipping containers and responds to viewport changes.
- Browser visual verification was unavailable in this session. Check desktop/mobile layouts, both themes, keyboard navigation, and the PDF editing flow before deploying.

The repository-wide lint run reports pre-existing failures in tool implementation files and the vendored PDF worker. Keep that separate from the focused lint result for the redesigned components.

## Repeatable checks

- `node --experimental-strip-types --test scripts/font-popover.test.mjs`: menu containment at desktop edges, mobile keyboard viewport, and zoom offsets.
- Start a production server, then run `node scripts/check-site.mjs`. Set `TOOLOUT_CHECK_URL` if it is not on port 3000. This checks initial HTML tool links, public page responses, page canonicals, JSON-LD, and AdSense/crawl endpoints.

## Validation completed

- Production build: passed, including TypeScript and static page generation.
- Focused ESLint check for the redesigned components and their supporting modules: passed with no warnings.
- Font-menu placement: four test cases passed, including hundreds of desktop edge combinations.
- Production HTTP smoke check: 32 pages returned 200 with matching canonicals; all 30 directory entries were present in the initial HTML. Shared navigation, JSON-LD, AdSense metadata, ads.txt, robots.txt, and sitemap checks passed.
- Browser interaction and screenshot checks: unavailable because no browser was connected. Positioning tests do not replace a visual check with a loaded PDF.
- Existing user changes in `src/app/globals.css` were preserved; the redesign lives in `src/app/redesign.css`.
