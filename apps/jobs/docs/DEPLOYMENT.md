# Deployment — jobs.toolout.online

## Domain plan
- Intended app domain: `jobs.toolout.online`.
- Expected web hosting: Vercel, subject to project verification.
- DNS management: Cloudflare, if authoritative nameservers currently point to Cloudflare.
- Do not change root-domain routing for `toolout.online` or `app.toolout.online` as part of this project unless explicitly approved.

## Setup checklist
- [ ] Confirm authoritative nameservers and existing DNS records.
- [ ] Confirm correct Vercel project.
- [ ] Add `jobs.toolout.online` in that project's Settings → Domains.
- [ ] Copy the exact DNS record target Vercel displays.
- [ ] Add/adjust the Cloudflare DNS record without creating conflicts.
- [ ] Start with DNS-only proxy status unless current provider instructions and architecture support another configuration.
- [ ] Verify domain in Vercel and HTTPS certificate.
- [ ] Set `NEXT_PUBLIC_APP_URL` (or actual app URL variable) to `https://jobs.toolout.online`.
- [ ] Configure auth callback/redirect URLs for production and preview separately.
- [ ] Configure storage CORS and signed URL rules if needed.
- [ ] Configure email sender domain authentication and delivery tests.
- [ ] Apply production database migrations using a safe release process.
- [ ] Verify health, logs, error reporting and uptime checks.
- [ ] Test signup, search, apply, employer access, moderation and resume permissions in production.
- [ ] Confirm backup and restore plan.
- [ ] Document rollback and incident contact.

## Release workflow
1. Feature branch and review.
2. CI: lint, typecheck, tests, build, dependency/security checks.
3. Preview deployment and end-to-end smoke tests.
4. Database migration review and backup where applicable.
5. Production deployment with monitoring.
6. Post-deploy smoke test and rollback decision.

Never claim domain/DNS/SSL is working without checking the actual provider status and live URL.
