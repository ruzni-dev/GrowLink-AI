# Production deployment preparation

No hosting provider, domain, purchase, or public deployment is configured here. Treat this as a deployment recipe, not a claim of production certification.

## Architecture

Use a TLS-terminating ingress or reverse proxy in front of the static frontend container. The frontend Nginx serves the Vite build and proxies `/api` and `/actuator/health` to the private backend service. Keep the Java service and MySQL reachable only on a private application network. Use a managed MySQL-compatible service or a hardened private MySQL installation; do not publish XAMPP or the Compose database port.

Prefer one public origin with `/api` reverse-proxied to the backend. If frontend and API use separate origins, set `FRONTEND_URL` to the exact frontend origin, set `VITE_API_BASE_URL` to the full API base URL at frontend build time, update the CSP `connect-src` allowlist, and test preflight requests. Do not use wildcard CORS.

## Prepare an existing database safely

1. Provision an empty production MySQL database and a restricted application account; configure TLS for database connections.
2. Restore a verified, encrypted backup of the existing GrowLink schema/data into that database, or apply a DBA-reviewed initial schema export. Preserve all user/profile/opportunity/mentorship/recommendation data.
3. Review `backend/src/main/resources/db/migration/V1__admin_support_tables.sql` against the target MySQL version and schema. Take and verify a backup before applying it.
4. Set `SPRING_PROFILES_ACTIVE=prod`, DB connection values, `JWT_SECRET` (at least 256 bits of cryptographically random entropy; Base64 is supported), `FRONTEND_URL`, and the pool size through the deployment secret manager.
5. Do not start the production backend against an unprepared target. The `prod` profile has Flyway auto-run disabled and Hibernate validates mappings only. First test the full schema and V1 migration on a disposable TiDB database. After a separately reviewed and approved migration, start the backend and verify Actuator health and application logs before scaling out.
6. Build the frontend with `VITE_API_BASE_URL=/api`, publish the image to a private registry, configure ingress TLS, and allow only public HTTPS access. Keep backend and database ports private.
7. Provision administrator access using the controlled SQL procedure in [Installation](INSTALLATION.md), then remove/disable the DBA bootstrap identity according to organizational policy.

**Fresh empty database caveat:** V1 adds Phase 13 tables; it is not a full initial schema for the entire existing application. A new environment must first receive a reviewed, versioned full-schema baseline export. Do not point production `ddl-auto=update` at an empty database to work around this prerequisite.

## TLS, DNS and reverse proxy

After obtaining a domain through your organization, point the frontend DNS record to the ingress and provision a certificate with the organization's ACME/certificate process. A separated API host needs its own DNS record and certificate. Redirect HTTP to HTTPS at the ingress, enable HSTS there after HTTPS has been verified, preserve `Host`, `X-Forwarded-For`, and `X-Forwarded-Proto`, and restrict inbound firewall rules to the ingress. `server.forward-headers-strategy=framework` allows Spring to interpret trusted proxy headers; configure the proxy so clients cannot spoof them.

## Health, rollout and rollback

Use `/actuator/health` for liveness/readiness checks. Health is public but reveals no component detail; other actuator paths require ADMIN and only `health` is exposed. Run any approved database migration as a separately controlled operation before rollout; the application does not run Flyway migrations automatically. Roll out one instance, verify sign-in and core read/write flows, then scale. Rollback application images independently. Database rollback is restore-from-backup unless a separately reviewed backward migration exists; never automatically drop tables or reverse a migration in production.

Production acceptance is blocked until the full schema baseline, end-to-end tests, TLS ingress, secret manager, database backup/restore test, and the remaining items in [Production Readiness](PRODUCTION_READINESS.md) are complete.
