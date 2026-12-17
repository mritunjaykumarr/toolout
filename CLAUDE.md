# ToolOut — Project Guide

> Orientation for AI agents. Read this first: it captures how the project is built and where things live, so you don't re-discover it each session.

@AGENTS.md

## What this is
ToolOut (https://toolout.online) is a commercial, **AdSense-monetized** directory of ~30 free browser utilities (PDF, image, resume/career, text, developer, QR, plus India-specific tools). Positioning: **free, private, no sign-up** — most tools run **100% client-side (no uploads)**. Only a few features touch the network (see API routes).

## Stack
- **Next.js 16.3.4** (App Router, Turbopack). This Next is newer than training data and APIs differ — read `node_modules/next/dist/docs/` before writing framework code (see AGENTS.md).
- **React 19.2.8**, **TypeScript 5** (strict), **Tailwind CSS v4** (`@import "tailwindcss"` + `@custom-variant dark`).
- Path alias: `@/*` → `./src/*`.
- Icons **lucide-react**. Animation **gsap** + **lenis** + **framer-motion** (v13, via LazyMotion `m`) + **@react-three/fiber / drei / three** (3D).
- Domain libs: **pdf-lib** + **pdfjs-dist** (PDF), **docx** + **mammoth** (Word), **qrcode**, **canvas-confetti**, **@huggingface/transformers** (client-side AI), **firebase**.

## Commands (Windows / PowerShell env)
- `npm run dev` — dev server (also rewrites the AGENTS.md banner; see Gotchas).
- `npm run build` — production build; **primary verification step**.
- `npx tsc --noEmit` — typecheck. `npm run lint` — eslint (flat config `eslint.config.mjs`).
- `npm run indexnow` — ping IndexNow (`scripts/submit-indexnow.mjs`).

## Hard constraints (do not violate — persisted in agent memory)
1. **Bundled AI models must be commercially licensed** (site runs AdSense) → **MIT / Apache-2.0 only**. Rejected: RMBG-1.4/2.0 (non-commercial), MODNet, `@imgly/background-removal` (AGPL). Inference stays **client-side** to preserve the privacy claim.
   - Current bg-remover model: `Ko033/isnet-general-use-onnx` (ISNet, Apache-2.0) in [hd-background-remover/page.tsx](src/app/tools/hd-background-remover/page.tsx); `NATIVE_SIZE = 1024`; WebGPU(fp16)→WASM(fp32) fallback via `pickDevice`.
2. **Landing animation stack runs on all devices** (GSAP + Lenis + Motion + R3F). Keep the SSR / reduced-motion guards.
3. **Privacy claim is load-bearing** — don't add silent network calls to client tools; flag any new network endpoint for auth.

## Directory map
```
src/app/
  layout.tsx      root: fonts, SEO metadata, theme-init script, GTM, AdSense, providers
  page.tsx        home → <HomeDirectory/>
  globals.css     Tailwind import + token set A (--canvas/--surface/--text/--accent)
  redesign.css    newer design system + token set B (--brand/--page-*/--header-height); ~2900 lines, prettier multi-line
  about|contact|privacy|terms|sitemap/page.tsx   static pages
  robots.ts sitemap.ts manifest.ts ads.txt/route.ts   SEO/monetization endpoints
  api/{domain-lookup,terabox,ai-resume}/route.ts      the ONLY server endpoints
  tools/<id>/layout.tsx   server: exports `metadata` + injects JSON-LD, wraps children
  tools/<id>/page.tsx     "use client": the tool UI
src/components/   shared UI (below)
src/lib/          tools registry + heavy per-tool logic (*Core.ts) + config
src/types/        ambient .d.ts (e.g. mammoth)
public/fonts/*.woff2   ~40 fonts feeding the PDF font library (resume/pdf-editor)
public/          banners/*.jpg images/*.png icon.svg og-image.png pdf.worker.min.mjs ads.txt
```

## Theming
- **Class-based** dark/light on `<html>` (`html.dark` / `html.light`) — NOT `prefers-color-scheme`.
- `ThemeProvider` ([components/ThemeProvider.tsx](src/components/ThemeProvider.tsx)) + an inline `<head>` script in [layout.tsx](src/app/layout.tsx) read `localStorage['toolout-theme']` and toggle the class (no theme flash). Default = light.
- **Two token systems, both loaded:** `globals.css` (`--canvas`, `--surface`, `--text`, `--accent`, …) and `redesign.css` (`--brand` #5752d9→#afaaff dark, `--page-ink/-muted/-bg/-card/-line`, `--header-height: 76px`). Newer UI uses the `--brand`/`--page-*` set. Redefine any new color under both `html.dark` and (where needed) `html.light`.
- Global reduced-motion CSS freezes all animations, so pure-CSS visuals (e.g. HeroVisual) need no per-component reduced-motion handling.

## Adding / editing a tool
1. **Register** in [src/lib/tools.ts](src/lib/tools.ts): push a `ToolItemData` to `TOOLS` (`id`, `title`, `category` matching a `CATEGORIES.key`, `categoryLabel`, `desc`, `path`, `icon`, `tags`, optional `badge`/`isTrending`). Directory filtering, search, and cards are all driven from here.
   - Virtual entries (`pdf-compressor`, `word-to-pdf`, `pdf-to-word`) have no folder — they deep-link into `pdf-suite?tab=…`.
2. `src/app/tools/<id>/layout.tsx` (server): export `metadata` (title/description/keywords/canonical/openGraph/twitter) + inject JSON-LD (`SoftwareApplication` + `BreadcrumbList`). Pattern: [word-counter/layout.tsx](src/app/tools/word-counter/layout.tsx).
3. `src/app/tools/<id>/page.tsx` (`"use client"`): the UI.
4. **Two page styling generations exist:**
   - *Newer/preferred:* wrap in [`ToolPageWrapper`](src/components/ToolPageWrapper.tsx) (`.tool-screen--redesigned`, CSS-var themed, light+dark; takes `steps`/`features`/`faqs`/`relatedTools`; renders breadcrumb + AdSlot).
   - *Older:* bespoke dark-only Tailwind (`bg-zinc-900`, `border-white/10`), e.g. [word-counter/page.tsx](src/app/tools/word-counter/page.tsx). Don't copy for new tools.
5. Heavy logic → `src/lib/<tool>Core.ts`, not the page. Verify with `npm run build`.

## Shared components (src/components)
- Chrome: `Header` (sticky 76px, search, mobile dialog), `Footer`, `ThemeToggle`, `ThemeProvider`, `ToolPreferences` (saved/recent in `localStorage['toolout-toolbox']`, via `useToolbox()`), `SmoothScroll` (Lenis).
- Landing: `HomeDirectory` (search/filter/sort over `TOOLS` + GSAP scroll animations), `HeroVisual` (CSS "toolkit orbit", dynamic `ssr:false`), `HeroPlayground`, `TrendingBanner`.
- Tool UI: `ToolCard`, `ToolPageWrapper`, `ToolWorkspaceNav`, `ToolDemoPreview`, `EmptyState`, `IndiaFlag`.
- Ads/gating: `AdSlot`, `AdSenseScript`, `TurnstileGate` (Cloudflare Turnstile).

## Shared logic (src/lib)
- `tools.ts` — TOOLS + CATEGORIES registry (source of truth for the directory).
- `pdfSuiteCore.ts`, `pdfEditorCore.ts` — PDF merge/split/compress/edit (pdf-lib + pdfjs-dist).
- `pdfFontLibrary.ts` / `pdfFontLoader.ts` / `pdfFontMatcher.ts` / `fontPopoverPosition.ts` — embed & match the `public/fonts` set into PDFs.
- `fileConverterCore.ts` (format conversion), `resumePdfGenerator.ts` (resume → PDF), `bulkMailCore.ts` (CSV + Gmail OAuth), `domainLookupCore.ts` (WHOIS/DNS, server route), `irctcService.ts` (rail info).
- `firebase.ts` (Firebase client), `site-config.ts` (`ADSENSE_CLIENT = ca-pub-7211021479773356`).

## API routes (the only server-side code; everything else is client-only)
- `api/domain-lookup` (WHOIS/DNS for domain-checker), `api/terabox` (link resolution), `api/ai-resume` (AI resume help). Bulk-mailer uses Gmail OAuth client-side; irctc calls upstream rail APIs.

## SEO & monetization
- Per-tool `layout.tsx` sets `metadata` + JSON-LD. Root [layout.tsx](src/app/layout.tsx) holds global metadata, Organization/WebSite JSON-LD; plus `sitemap.ts`, `robots.ts`, `manifest.ts`, `ads.txt`.
- AdSense `ca-pub-7211021479773356` ([site-config.ts](src/lib/site-config.ts)); GTM `GTM-WR2JRSP7` and `GTM-PQQ7VM3Z`, loaded after cookie consent by [DeferredThirdPartyScripts](src/components/DeferredThirdPartyScripts.tsx).
- `next.config.ts` sets security headers (HSTS, nosniff, X-Frame-Options, Permissions-Policy, COOP allow-popups) + per-route cache-control.

## Gotchas
- **AGENTS.md is auto-rewritten by `next dev`** (the "This is NOT the Next.js you know" block). Commit it with your work; don't fight it. Next 16 docs live at `node_modules/next/dist/docs/`.
- **redesign.css is prettier-formatted multi-line** (~2900 lines) — match multi-line formatting when editing; grep offsets captured before a reformat go stale.
- **Two token systems + two page generations** — check which a file uses before styling.
- Env is **Windows / PowerShell**; the Bash tool is available for POSIX scripts.
