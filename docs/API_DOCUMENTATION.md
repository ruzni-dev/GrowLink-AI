# API notes

Base URL is `/api` (or `VITE_API_BASE_URL` when the frontend and backend are hosted separately). JSON requests use `Content-Type: application/json`. Protected endpoints require `Authorization: Bearer <access-token>`. Do not place tokens in URLs or logs.

## Implemented route families

| Area | Routes |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/logout` |
| Profiles | `GET/PUT /profiles/me`, plus `/profiles/me/skills`, `/education`, `/experience`, and `/interests` operations |
| Talent | `GET /talents`, `GET /talents/search`, `GET /talents/{id}` |
| Mentorship | `/mentorship/offers` and `/mentorship/requests` operations |
| Opportunities | `/opportunities`, `/opportunities/search`, `/opportunities/{id}`, `/opportunities/saved`, `/opportunities/applications` |
| Recommendations | `/recommendations/dashboard` and `/recommendations/preferences` |
| Admin | `GET /admin/dashboard/stats`, `GET /admin/dashboard/activity`, `GET /admin/users`, `GET /admin/users/{id}`, `PATCH /admin/users/{id}/status`, `GET /admin/audit-logs` |
| Health | `GET /health` (includes database reachability), `/actuator/health` |

Admin endpoints require the ADMIN role on the backend. User lists are paginated (`page`, `size` up to 100); optional filters include `q`, `status`, `from`, and `to`. Status changes accept `ACTIVE` or `SUSPENDED`; moderation does not delete records. Login returns a short-lived JWT. Logout currently asks the client to discard it; see [Security](SECURITY.md) for the server-side revocation limitation.

Verification and content-report entities currently have no user or admin API. Do not treat them as available workflows. Opportunity and mentorship admin moderation, audit search, and platform settings are also not implemented. For exact DTO validation and route methods, inspect the corresponding controller and DTO source; no OpenAPI spec is currently generated.
