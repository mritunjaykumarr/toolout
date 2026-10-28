# Phase 02 — Authentication and Roles

## Goal
Implement reliable identity, account lifecycle and server-enforced role access.

## Scope
- Integrate approved auth provider.
- Sign up/sign in/sign out, account recovery and email verification where supported.
- Create/synchronize local user record safely.
- Define candidate, employer member/admin and platform admin role boundaries.
- Create protected route and server-side authorization helpers.
- Add account status handling, rate limits and security events.
- Add tests for unauthorized access and role escalation.

## Acceptance criteria
- Auth works in local and preview environments.
- Callback URLs are configured without weakening production security.
- Every protected data action checks identity and authorization server-side.
- Candidate cannot become admin by editing client state or request payload.
- Cross-user and cross-company access tests pass.
- Secrets stay server-side.
