# Environment variables

The root `.env.example` contains local Compose placeholders only. Copy it to `.env`, replace all placeholder values with unique random secrets, and keep `.env` out of version control. Production values belong in a deployment secret manager.

| Variable | Required | Use |
|---|---:|---|
| `SPRING_PROFILES_ACTIVE` | Yes | `prod` for production; local Compose selects `dev`. |
| `DB_URL` | Yes | JDBC URL for MySQL. Production should require TLS and must not include a password. |
| `DB_USERNAME` / `DB_PASSWORD` | Yes | Restricted database application account. |
| `JWT_SECRET` | Yes | High-entropy HMAC signing key. Generate with `openssl rand -base64 48`; rotate with a planned token invalidation/user reauthentication procedure. |
| `JWT_EXPIRATION_SECONDS` | No | Access-token lifetime; defaults to 900 and is limited to 86400 seconds. |
| `FRONTEND_URL` | Yes | Exact allowed browser origin for CORS, e.g. `https://growlink.example.com`. |
| `DB_POOL_MAX_SIZE` | No | Hikari maximum pool size; default 20. Tune against MySQL connection limits and replica count. |
| `DB_POOL_MIN_IDLE` | No | Hikari minimum idle connections; default 3. |
| `DB_POOL_CONNECTION_TIMEOUT_MS` | No | Hikari connection wait timeout; default 30000. |
| `DB_POOL_MAX_LIFETIME_MS` | No | Hikari connection lifetime; default 1800000. |
| `PORT` | No | Backend listener port; default 8080. |
| `VITE_API_BASE_URL` | No | Public frontend API base, default `/api`. It is compiled into the client and must contain no secret. |
| `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD` | Local Compose | MySQL bootstrap credentials for local use only. Use different random values. |
| `WEB_PORT` | Local Compose | Host port for the local frontend, default 8088. |

The example secret is deliberately invalid placeholder text. Generate secrets rather than copying it. Changing `JWT_SECRET` immediately invalidates all existing tokens; schedule rotation accordingly.
