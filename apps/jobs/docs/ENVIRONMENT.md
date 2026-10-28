# Environment Configuration

## Mandatory Backend Invariant
> **CRITICAL ARCHITECTURAL INVARIANT:** ToolOut Jobs MUST reuse the existing ToolOut Supabase project, credentials, authentication identities, and compatible backend services. A separate frontend deployment does not authorize creating a separate backend or database.

Never put actual secrets, API keys, passwords, production database URLs or signed URLs in this file. Use the deployment provider's encrypted environment settings.

## Proposed variable names (only add those actually used)
- `DATABASE_URL` — PostgreSQL connection string.
- `DIRECT_URL` — direct database URL if the chosen ORM/provider requires it.
- `AUTH_SECRET` — server-side auth/session secret if required by the selected provider.
- `AUTH_URL` — canonical app URL if required.
- `NEXT_PUBLIC_APP_URL` — public URL only; expected production value `https://jobs.toolout.online`.
- `OBJECT_STORAGE_ACCOUNT_ID` — storage account identifier if required.
- `OBJECT_STORAGE_ACCESS_KEY_ID` — server-only storage credential.
- `OBJECT_STORAGE_SECRET_ACCESS_KEY` — server-only storage credential.
- `OBJECT_STORAGE_BUCKET` — private bucket name.
- `EMAIL_API_KEY` — server-only transactional email key.
- `EMAIL_FROM` — verified sender address.
- `AI_API_KEY` — server-only key; only for approved later AI phase.
- `ERROR_MONITORING_DSN` — configure according to provider's public/private DSN rules.

## Rules
- Inspect the repository's actual variable names before adding or renaming anything.
- Use `.env.example` with placeholders, never real values.
- Ensure `.env*` secrets are ignored by Git; allow `.env.example`.
- Configure Preview and Production separately.
- Rotate any credential accidentally committed or pasted into logs.
- Never prefix a secret with `NEXT_PUBLIC_`.
- Validate required environment variables at startup with safe error messages.
- Document local setup steps and provider-specific redirect/callback URLs.
