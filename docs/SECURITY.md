# Security notes

## Current controls

- Passwords are stored with BCrypt; registration validates shape/length and public registration cannot grant ADMIN.
- JWTs are signed and time-limited. The configured lifetime is validated and capped at one day (default 15 minutes).
- `/api/admin/**` requires ADMIN on the server. User-owned APIs generally derive user identity from the authenticated principal and use DTOs.
- CORS is restricted to the configured exact `FRONTEND_URL`, permits explicit methods/headers, and does not allow cookies.
- Spring Security provides standard response headers; the app adds a restrictive CSP and frame denial. Production enables HSTS. The Nginx static server adds CSP, nosniff, frame denial and referrer policy.
- Production hides SQL statements, exposes only Actuator health, and uses structured console logs. Nginx rate-limits login and registration requests.
- Admin status changes are audited. No seeded administrator is created; use controlled provisioning.

## Known limitations requiring action before public launch

- Logout currently clears the token in the client; the backend does not revoke a stolen JWT before expiry. Short token life limits but does not eliminate this risk. Implement a tested revocation/refresh-token strategy before high-risk public operation.
- Nginx rate limiting protects only requests routed through that Nginx. Production ingress must preserve equivalent login/registration throttling and the backend must not be exposed directly.
- The Phase 13 verification/report entities do not yet have submission/review APIs or private evidence storage. Opportunity/mentorship moderation and platform settings are also incomplete.
- The admin UI currently covers overview and users only. Review/audit workflows and role restrictions still require broader authorization and UI tests.
- The current user-role model includes MENTOR and ORGANIZATION in addition to USER and ADMIN. Public registration requests for ADMIN are downgraded; admin provisioning is database-operator controlled.
- Same-origin frontend/API is the configured CSP default. A split-origin deployment must add only its exact API origin to `connect-src` and verify CORS preflight behavior.
- This work did not complete a penetration test, dependency vulnerability scan, browser accessibility audit, or production database restore drill.

Never log authorization headers, passwords, JWTs, evidence contents, or unnecessary personal information. Keep the database private, use TLS for browser and database traffic, rotate keys through an incident plan, and review dependency advisories at every release.
