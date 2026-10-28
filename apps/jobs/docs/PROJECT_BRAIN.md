# Project Brain — ToolOut Jobs

## Mandatory Backend Invariant
> **CRITICAL ARCHITECTURAL INVARIANT:** ToolOut Jobs MUST reuse the existing ToolOut Supabase project, credentials, authentication identities, and compatible backend services. A separate frontend deployment does not authorize creating a separate backend or database.

## Product vision
ToolOut Jobs is a job discovery and recruitment platform hosted at `jobs.toolout.online`. It should help candidates find relevant opportunities and apply with minimal repetitive work, while giving legitimate employers tools to publish vacancies and manage applicants.

## Primary user groups
1. **Guest:** browse public jobs and company pages; can be prompted to sign in to apply.
2. **Candidate:** manage profile, resume, job preferences, saved jobs, applications, notifications, and consent.
3. **Employer member:** manage permitted company jobs and applicants.
4. **Employer administrator:** manage company profile, team membership, roles, and billing later if approved.
5. **Platform moderator/admin:** review reports, verify employers, moderate listings, manage abuse, and audit privileged actions.

## Product principles
- Candidate trust and privacy over growth hacks.
- Accurate job details, source attribution, freshness and scam reporting.
- One-click application only when the platform can actually submit to an internal or authorized endpoint.
- Clear distinction between **applied internally**, **redirected externally**, and **external submission confirmed**.
- Mobile-first, accessible, fast, responsive UI.
- No fake job counts, invented employers, fake reviews, or unverified application success.
- Do not copy Naukri/Foundit trademarks, proprietary assets, or exact page designs.

## Proposed first-release scope
- Public landing page and job search.
- Job detail page with source and expiry/status information.
- Candidate authentication and profile.
- Resume upload and private storage.
- Direct applications to jobs posted on ToolOut Jobs.
- Candidate application history and status.
- Employer registration, verification workflow, company profile, job CRUD, applicant review.
- Admin moderation and reporting.
- Email notifications for important events.
- Search, filters, pagination, audit trail, abuse protection.
- Production deployment, monitoring, backups and recovery plan.

## Later scope (do not build until approved)
- AI resume-job matching and recommendations.
- Resume review/ATS feedback.
- Interview preparation.
- Employer subscriptions, featured jobs, billing and invoices.
- Authorized external job feeds and partner APIs.
- Advanced analytics, mobile apps, multilingual support.
- Automated external form filling only where allowed and clearly disclosed.

## One-click apply rules
### Internal jobs
The candidate submits a profile snapshot and chosen resume to ToolOut Jobs. The backend verifies eligibility, prevents duplicates, writes an application transactionally, and returns a durable application ID. The employer can then view the application according to authorization rules.

### External jobs
Use an official API/feed or employer-authorized integration. If only an external URL exists, show **Apply on employer site** and record a click/redirect event, not a successful application. Do not collect external-site credentials or bypass CAPTCHA, access controls, or terms.

## Initial architecture assumption
Proposed stack is Next.js + TypeScript, PostgreSQL, Prisma, managed authentication, private object storage (e.g. Cloudflare R2), email provider, and Vercel. These are proposals until confirmed by repository inspection and documented decisions.

## Product metrics
Track only what is necessary:
- job search to job detail conversion
- detail to application-start and completed-application conversion
- duplicate/rejected submissions
- time to first relevant job
- employer time-to-review
- job freshness and report resolution
- errors, latency, accessibility and security findings

## Non-goals
- Guaranteeing a job, interview, or recruiter response.
- Misrepresenting external redirects as applications.
- Unauthorized copying or scraping of other job portals.
- Public exposure of resumes or private contact details by default.
