# Installation

## Requirements

- Java 21
- Node.js 22 and npm
- MySQL 8.x for a realistic local environment (XAMPP MySQL is development-only)
- Maven, or the included Maven Wrapper

## Local setup

1. Create a MySQL database named `growlink_ai`. Do not use a production database for local testing.
2. Set `DB_USERNAME`, `DB_PASSWORD`, and a fresh `JWT_SECRET` in the shell that will run Spring Boot. Generate a Base64 secret with `openssl rand -base64 48`; do not reuse signing keys across environments.
3. In `backend`, run `./mvnw spring-boot:run` (Windows PowerShell: `.\mvnw.cmd spring-boot:run`). The default `dev` profile uses Hibernate `update` for local development only.
4. In `frontend`, run `npm ci`, then `npm run dev`. Vite proxies `/api` to `http://localhost:8080` for development only.

For first-time admin access, create a normal account, verify its identity out of band, then have an authorized database operator promote that account:

```sql
UPDATE users SET role = 'ADMIN', status = 'ACTIVE' WHERE email = 'verified-operator@example.com';
```

Use a controlled SQL client and a specific verified account. There is no automatic admin seed account and no public admin registration endpoint. The account must sign in again to receive a token with current authorization.

For containerized local use, copy `.env.example` to `.env`, replace every placeholder with unique random values, then run `docker compose up --build`. Do not use this development-profile Compose stack as a public deployment.
