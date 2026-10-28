# Design System and UX Requirements

## Design direction
Create a distinct, polished recruitment product. Use job-board conventions for usability but do not clone Naukri/Foundit branding or exact layouts. Confirm the final palette, typography and logo before implementation.

## UX principles
- Clear primary search on the public homepage.
- Job cards show role, employer, location, experience, salary only if known, posted date and trustworthy source.
- Keep application CTA prominent and unambiguous.
- Distinguish internal **Apply now** from external **Apply on employer site**.
- Avoid deceptive urgency, fake scarcity or dark patterns.
- Show form progress, validation, loading, empty, error and success states.
- Keep filters usable on mobile; preserve them in URL parameters.
- Use clear labels and plain language.

## Accessibility
- Semantic landmarks and heading hierarchy.
- Keyboard access and visible focus.
- Proper form labels and accessible error announcements.
- Sufficient contrast and non-colour-only status indicators.
- Meaningful alt text; decorative images ignored by assistive tech.
- Respect reduced-motion preferences.
- Target WCAG 2.2 AA as a goal; verify with automated and manual testing.

## Responsive breakpoints
Follow the existing project's tokens if present. Otherwise define a small consistent set and test narrow mobile, tablet, laptop and wide desktop. Do not scatter arbitrary breakpoints.

## Component families
- Header, navigation, footer, mobile menu.
- Job search form, filter drawer, sort control, job card, pagination.
- Job detail, company profile, source/expiry badges.
- Candidate profile editor, resume uploader, education/experience editor.
- Apply confirmation, application status timeline.
- Employer job editor, applicant table/list, candidate detail with permission gates.
- Admin moderation queue, report detail, audit history.
- Toasts, dialogs, skeletons, empty states, errors and confirmations.

## Visual QA
Use screenshots at mobile and desktop sizes, inspect spacing, typography, alignment, overflow, focus states and real content density. Do not treat a successful build as proof that UI quality is complete.
