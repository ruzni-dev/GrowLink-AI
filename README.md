# GrowLink AI

GrowLink AI is a React/TypeScript community platform backed by Java 21, Spring Boot 4, Spring Security/JWT, Spring Data JPA and MySQL. The web client is a Vite app; `frontend/nginx.conf` also provides the production static server and same-origin `/api` reverse proxy.

## Start locally

Install Java 21, Node.js 22, npm, Maven (or use the Maven Wrapper), and MySQL. XAMPP MySQL is supported for development only. Start MySQL and create `growlink_ai`, copy `.env.example` to an ignored `.env` if using Compose, then run the backend and frontend using the commands in [Development](docs/DEVELOPMENT.md). The default Spring profile is `dev`; do not expose it to the public internet.

For a containerized local stack, set unique values in `.env` and run `docker compose up --build`. Open `http://localhost:8088`. This local stack uses the `dev` backend profile and is not a production deployment.

## Deploy on Render

Use the root `render.yaml` as a Blueprint to create the frontend and API services. It sets each service's root directory to its Dockerfile directory and wires the frontend's `/api` proxy to the API over Render's private network. Provide the API's `DB_HOST`, `DB_USERNAME`, and `DB_PASSWORD` when Render prompts for them; the blueprint uses TiDB Cloud on port `4000` by default. Set `DB_NAME` and `DB_PORT` if your database uses different values.

The production profile validates the existing database schema and does not create it or add demo records. Provision and populate the production database before the API deploys; the repository's development seeder runs only in the local `dev` profile. See [backend deployment notes](backend/DEPLOYMENT.md) for the production schema requirements.

## Production status

This repository is not yet production-certified. Read the [readiness report](docs/PRODUCTION_READINESS.md), [production deployment guide](docs/PRODUCTION_DEPLOYMENT.md), and [security notes](docs/SECURITY.md) before exposing a service. In particular, production requires a reviewed MySQL schema baseline and TLS-terminating ingress. No public deployment or database migration was performed by this work.

See [installation](docs/INSTALLATION.md), [environment variables](docs/ENVIRONMENT_VARIABLES.md), [database backup and recovery](docs/DATABASE_BACKUP.md), and [API notes](docs/API_DOCUMENTATION.md) for details.
