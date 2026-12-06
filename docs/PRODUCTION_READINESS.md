# Production readiness audit

Audit date: 2026-12-05. This is a repository review, not a security certification.

## Findings and work completed in this pass

- **High: unsafe backend defaults.** The former single properties file defaulted to local MySQL root/blank password, Hibernate `update`, and SQL logging. Configuration is now split into common, `dev`, and `prod`; production requires DB/JWT/frontend environment values, uses Hibernate `validate`, disables SQL output, configures Hikari, and keeps Flyway auto-run disabled until the full schema and target-database compatibility are reviewed.
- **High: insecure admin bootstrap present in staged workspace.** Removed the initializer that seeded a predictable `admin@growlink.com` / `Admin@123` account. Admin provisioning is documented as a controlled database operation.
- **Medium: incomplete production edge controls.** Added exact-origin CORS, CSP/frame protections, production HSTS, Nginx security headers, and Nginx login/register rate limiting. These controls assume all external traffic passes through the configured proxy.
- **Medium: database status was falsely reported.** `/api/health` now performs a `SELECT 1` and returns 503 if the DB is unreachable; Actuator is added with health as the only exposed endpoint.
- **Medium: invalid nested Spring Data query derivation.** Replaced relation email query fragments with explicit nested paths (`User_Email`, `Mentor_Email`, `CreatedBy_Email`) after the suite showed `Unable to ignore case of ... User types` errors.
- **Medium: no migration path for the Phase 13 tables.** Added additive Flyway V1 migration for audit, verification, and report tables. Production needs an existing schema baseline; this migration is not a full initial schema for an empty database.
- **Deployment artifacts:** added Dockerfiles, local-only Compose, root `.env.example`, and operational documentation.

## Existing implementation gaps

- Phase 13 is incomplete: no verification submission/review APIs, secure evidence store, report workflow, opportunity/mentorship admin moderation, or platform settings. Admin page supports only dashboard and users. Counts for verification/reports are real database counts but remain zero until APIs populate those tables.
- JWT logout is client-side only; tokens cannot be revoked server-side before expiration. No refresh-token workflow or persisted login failure lockout exists. Edge throttling only works when the Nginx/ingress cannot be bypassed.
- Auth state is in-memory in the browser, so page refresh signs the user out. This is safe from persistent token storage but a UX limitation.
- Frontend uses a hand-rolled pathname router; no automated browser/e2e or accessibility suite is present. No CSP browser-console audit was performed.
- User-owned endpoints and moderation status transitions still need a systematic IDOR/ownership audit. Existing tests cover only part of the listed flows.
- A production schema bootstrap for a brand-new empty MySQL database is not provided. Restore/import an approved complete schema baseline before enabling `prod`.
- No live production database was connected, no schema migration was executed against XAMPP or production data, and no cloud deployment was performed.

## Verification

On 2026-12-06, `mvn clean verify` passed all 43 backend tests and packaged the Spring Boot application. `npm run build` passed. Docker/Compose could not be built or exercised because Docker is not installed in this environment. No MySQL instance was connected and no migration was applied. The migration must still be verified against the target MySQL version. A dependency/SBOM scan, ingress/TLS review, load test, backup/restore drill, and external security review remain release gates.

## Release checklist

- [ ] Resolve all Maven test failures and add tests for admin status changes, role escalation, ownership, and token expiry.
- [ ] Complete remaining Phase 13 verification/report/moderation/settings workflows.
- [ ] Implement server-side logout/revocation or document and accept the residual token window.
- [ ] Review and migrate the full schema using tested Flyway migrations; test both existing-data upgrade and blank install.
- [ ] Provision MySQL with TLS, restricted user, private network, verified backup and restore.
- [ ] Set a unique JWT key and secrets in the production secret manager; never use `.env.example` placeholders.
- [ ] Configure HTTPS ingress, trusted forwarded headers, HSTS and rate limits; keep backend and MySQL unexposed.
- [ ] Pass backend and frontend tests, Docker build/health checks, browser route checks, dependency scan, and restore drill.
- [ ] Provision the first administrator through the controlled procedure; review audit events.
