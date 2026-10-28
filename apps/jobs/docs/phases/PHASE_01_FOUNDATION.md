# Phase 01 — Foundation and Design System

## Goal
Create a stable, responsive application shell, engineering quality gates, and safe reuse of the existing ToolOut Supabase backend without altering existing data.

## Scope & Status
- [x] Configure Next.js 16 App Router + React 19 + TypeScript strict mode in `jobs_toolout/`.
- [x] Set up lint (`npm run lint`), typecheck (`npm run typecheck`), and production build (`npm run build`).
- [x] Establish design tokens, typography, spacing, colors, radii, shadows, and accessible responsive rules.
- [x] Implement global layout, public navigation with mobile drawer, footer with ToolOut ecosystem links, and page container.
- [x] Implement reusable UI primitives: `Button`, `Input`, `Badge`, `Card`, `Container`, `Skeleton`, `EmptyState`, and `ErrorState`.
- [x] Add accessible navigation, keyboard focus rings, and reduced-motion support.
- [x] Establish route shells: `/`, `/jobs`, `/jobs/[slug]`, `/login`, `/register`, `/candidate`, `/employer`, `/companies`.
- [x] Add error boundary (`error.tsx`), custom 404 (`not-found.tsx`), `robots.ts`, and `sitemap.ts`.
- [x] Add safe environment validation (`src/lib/env.ts`) and `.env.example` with zero secrets committed.
- [x] Reusable Supabase client architecture in `src/lib/supabase/` mirroring `toolout` SSR setup.

## Out of scope (Strictly preserved for later phases)
Real auth, resume uploads, real job records, employer publishing workflows, AI, billing, and external feed ingestion.

## Acceptance criteria results
- **App starts locally and production build passes**: Verified with `npm run build` (0 errors) and browser smoke test.
- **No secrets committed**: Verified; `.env.example` uses clear placeholders.
- **Main shell works at mobile, tablet and desktop widths**: Verified with responsive Tailwind classes, responsive search grids, and interactive mobile drawer.
- **Keyboard focus, labels and contrast are checked**: Accessible focus rings, semantic landmarks, and WCAG-friendly contrast applied.
- **Existing functionality preserved**: Zero changes made to `toolout/` main application or production Supabase tables.
- **Design decisions documented**: Recorded in `DESIGN_SYSTEM.md`, `DECISIONS.md`, `CHANGELOG.md`, and `PROJECT_STATUS.md`.
