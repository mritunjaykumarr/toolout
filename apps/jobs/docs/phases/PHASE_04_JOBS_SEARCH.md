# Phase 04 — Companies, Job Listings and Search

## Goal
Create company/job records and a trustworthy public job discovery experience.

## Scope
- Company profile model and public approved company page.
- Job create/edit/draft/publish/pause/close/expire lifecycle.
- Public job list, detail page, search, filters, sort and pagination.
- Filters: role/keyword, location, experience, employment type, work mode, salary when available, company and date.
- Search query parameters are shareable.
- Job source attribution, posted/updated/expiry date, reporting and duplicate checks.
- SEO metadata, canonical URLs, sitemap and robots rules as appropriate.
- Seed development data clearly labelled as fake/demo; never mix it with production jobs.

## Acceptance criteria
- Only published/open jobs appear in public search.
- Closed and expired jobs cannot be applied to.
- Search and filters work together and paginate correctly.
- Unknown salary/source information is not fabricated.
- Job content is validated and rendered safely.
- Listing pages work on mobile and have useful loading/empty/error states.
