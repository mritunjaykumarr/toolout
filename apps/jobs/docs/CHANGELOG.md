# Changelog

Record meaningful changes newest first. Do not record a feature as shipped unless verified.

## [Phase 02] - 2026-10-27 - Authentication and Roles
### Added
- **Unified Supabase Auth Integration**: Integrated existing ToolOut Supabase project authentication (`auth.users`) without duplicating user accounts or modifying existing production tables.
- **Candidate & Employer Registration**:
  - Interactive role switcher tabs in `src/components/auth/RegisterForm.tsx` allowing users to register as either **Candidate (Job Seeker)** or **Employer (Hiring)**.
  - Server action `registerAction` in `src/app/register/actions.ts` capturing role metadata and organization details.
  - Automatic unique username generation avoiding null-constraint violations on `public.profiles` caused by the shared `on_auth_user_created` trigger.
  - Confirmation email dispatched with origin-aware verification links.
- **Candidate & Employer Authentication**:
  - Responsive `LoginForm.tsx` with email/username resolution, show/hide password toggle, and honeypot protection.
  - Integrated "Forgot Password" drawer calling `requestPasswordResetAction` with secure reset links.
  - Password reset landing page at `/auth/reset` for authenticated recovery sessions.
- **Server-Side Route Protection & Role Authorization**:
  - Server helper `requireAuth()` in `src/lib/auth/server.ts` enforcing authentication and role boundaries on protected routes.
  - `/candidate` route protected: unauthorized visitors are redirected to `/login?next=/candidate&reason=unauthenticated`; employers accessing candidate areas are safely routed with restriction notices.
  - `/employer` route protected: unauthorized visitors are redirected to `/login?next=/employer&reason=unauthenticated`; candidates are safely routed with restriction notices.
  - Role resolution helper `resolveUserRole()` in `src/lib/auth/roles.ts` resolving from `raw_user_meta_data.role` with candidate default fallback.
  - Open redirect protection via `getSafeRedirectPath()`.
- **Session Management & Callbacks**:
  - Client-side `AuthProvider` and `useAuth()` hook in `src/components/AuthProvider.tsx` listening to Supabase auth events and syncing state.
  - Route handler `/auth/confirm/route.ts` handling both PKCE code exchanges and OTP token_hash confirmations, routing users to their appropriate dashboard post-verification.
  - Route handler `/auth/signout/route.ts` for cookie invalidation on server and client.
  - Updated global `Header.tsx` displaying user initials, verified role badge, direct workspace navigation, and Sign Out button.
- **Additive Schema Proposal**:
  - Created proposal document `docs/MIGRATION_PROPOSAL_PHASE_02.md` and additive migration SQL `supabase/migrations/20261027_roles_and_profiles.sql` defining `candidate_profiles` and `employer_profiles` with strict RLS policies, pending production approval.

## [Phase 01] - 2026-10-26 - Foundation and Project Setup
### Added
- **Core App Scaffold**: Production-ready Next.js 16 App Router application initialized in `jobs_toolout/` with React 19, TypeScript strict mode, and Tailwind CSS v4.
- **ToolOut Backend Client Architecture**: Safe browser, server, and service-role client singletons (`src/lib/supabase/client.ts`, `server.ts`, `admin.ts`) replicating ToolOut's `@supabase/ssr` cookies handler. Reuses the existing ToolOut Supabase project without creating any new databases or altering tables.
- **Environment Management**: Documented `.env.example` with placeholders (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_APP_URL`) and startup validation in `src/lib/env.ts`.
- **Design System Foundations**: Reusable UI component family in `src/components/ui/` (`Button`, `Input`, `Badge`, `Card`, `Container`, `Skeleton`, `EmptyState`, `ErrorState`) adhering to `DESIGN_SYSTEM.md` tokens and accessibility standards.
- **Application Shell & Layout**:
  - Global `Header` with ToolOut Jobs brand emblem, public navigation, ToolOut ecosystem bridge, and responsive mobile drawer.
  - Global `Footer` with trust and privacy links, candidate/employer sections, and ecosystem attribution.
  - Public `HomePage` with hero search bar, trending skill badges, popular job categories, preview featured job cards, and ethical recruitment trust banner.
  - Public routes: `/jobs`, `/jobs/[slug]`, `/companies`, `/login`, `/register`, `/candidate`, `/employer`, `/not-found`, and `/error`.
- **SEO & Metadata**: Semantic HTML landmarks, Open Graph & Twitter Card tags, canonical domain `https://jobs.toolout.online`, standard `robots.ts`, and dynamic `sitemap.ts`.
- **Quality Gates**: `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), and `npm run build` fully verified.

## Unreleased
- Created initial ToolOut Jobs project documentation blueprint.
- No application code or deployment state has been verified by these documents.
