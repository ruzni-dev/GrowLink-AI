# Development

## Run

- Backend: from `backend`, `./mvnw spring-boot:run` (Windows: `.\mvnw.cmd spring-boot:run`). The Maven Wrapper needs a writable Maven cache. If the Windows wrapper fails due to PowerShell setup, install Maven 3.9+ and run `mvn spring-boot:run`.
- Frontend: from `frontend`, `npm ci` then `npm run dev`.
- Tests: from `backend`, `./mvnw test` (Windows: `.\mvnw.cmd test`).
- Frontend production build: from `frontend`, `npm run build`.
- Local Docker stack: repository root, `docker compose up --build`; stop with Ctrl+C, or `docker compose down`. `docker compose down -v` deletes the local database volume and should only be used when that data is disposable.

## Configuration and conventions

Spring uses `application.properties` plus the default `dev` profile. Development supports local XAMPP MySQL via `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`. The Vite proxy target is for development only. The frontend uses `VITE_API_BASE_URL` (default `/api`); this is a public URL and must never contain credentials.

Do not put real secrets in properties files, TypeScript, Dockerfiles, Compose, logs, screenshots, or commits. `.env.example` is a placeholder template; local `.env` files are ignored. Do not point integration tests at production. Test classes use H2 and isolated test schemas.

Use DTOs for API boundaries, validate request bodies, scope reads and writes to the authenticated principal, paginate growing collections, and add authorization tests when changing sensitive endpoints. Keep admin actions server-side and audit them. Additive schema work must include a reviewed migration.
