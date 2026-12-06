# Backend deployment preparation

This guide prepares the backend for a later deployment. No cloud connection,
database migration, or deployment is performed by these instructions.

## Local XAMPP development

The default Spring profile is `dev`. It retains the existing XAMPP-compatible
MySQL/MariaDB settings in `src/main/resources/application-dev.properties`:

- Host and port: `localhost:3306`
- Database: `growlink_ai`
- Username: `root` by default; override with `DB_USERNAME`
- Password: `MYSQL_PASSWORD` (empty by default for the existing local setup)
- Hibernate schema mode: `update`
- Flyway: disabled

You can override the local JDBC URL with `DB_URL`. Do not set
`SPRING_PROFILES_ACTIVE=prod` for XAMPP development. The test profile uses an
isolated in-memory H2 database and `create-drop`; this is not the local XAMPP
database.

## TiDB Cloud production configuration

Set `SPRING_PROFILES_ACTIVE=prod` in the deployment platform. Supply database
values as environment variables or through its secret manager; do not commit a
production `.env` file.

| Variable | Required | Value or purpose |
|---|---:|---|
| `DB_HOST` | Yes | TiDB Cloud cluster hostname only; no scheme or port |
| `DB_PORT` | No | `4000` by default |
| `DB_NAME` | Yes | `growlink_ai` |
| `DB_USERNAME` | Yes | TiDB Cloud database username shown for the cluster |
| `DB_PASSWORD` | Yes | TiDB Cloud database password; store as a deployment secret |
| `JWT_SECRET` | Yes | Production-only, high-entropy JWT signing secret |
| `FRONTEND_URL` | Yes | Exact HTTPS frontend origin allowed by CORS |
| `PORT` | No | Backend HTTP port; defaults to `8080` |
| `DB_POOL_MAX_SIZE` | No | Hikari maximum pool size; defaults to `20` |

The JDBC URL is assembled from the DB variables and has this format (no
credentials are embedded):

```text
jdbc:mysql://${DB_HOST}:${DB_PORT:4000}/${DB_NAME}?sslMode=VERIFY_IDENTITY&serverTimezone=UTC
```

The MySQL Connector/J dependency is managed by Spring Boot 4.0.0 as version
`9.5.0`. Connector/J supports `sslMode=VERIFY_IDENTITY`: it requires TLS, checks
the server certificate chain against trusted roots, and verifies that the
certificate hostname matches `DB_HOST`. Use the cluster hostname from TiDB Cloud,
not an IP address. No client certificate or certificate file is configured by
this application.

## Database safety and migration preparation

Production uses Hibernate `ddl-auto=validate`, disables Spring SQL script
initialization, and has Flyway disabled. Hibernate must not create or alter the
production schema. Do not enable Flyway or start a migration until the schema
and data migration have been reviewed and explicitly approved.

The repository currently contains only
`src/main/resources/db/migration/V1__admin_support_tables.sql`. It adds three
Phase 13 tables to an existing `users` table; it is **not** a complete initial
schema for a blank database. The production database must not be initialized
from V1 alone. Before a future migration:

1. Make and verify a restorable backup of the source database.
2. Compare the full existing MariaDB/MySQL schema with the TiDB target and
   prepare a complete, reviewed schema/data migration plan.
3. Test the schema and V1 DDL on a disposable TiDB Cloud Starter database,
   including foreign keys, indexes, timestamp precision, Hibernate validation,
   and all application integration tests.
4. Review the migration baseline and run any approved migration as a deliberate,
   separately controlled operation. Do not use Hibernate `update`, `create`, or
   `create-drop` against production.

TiDB is MySQL-compatible, but the existing schema was developed against local
MySQL/MariaDB. The V1 migration uses InnoDB, `AUTO_INCREMENT`, foreign keys,
indexes, and `TIMESTAMP(6)`; validate these against the specific TiDB cluster
before applying it. Connector compatibility does not prove that the complete
existing schema or data can be migrated without changes.

`InterestInitializer` runs on startup in all profiles and inserts any missing
default interest rows; it does not delete existing rows. `DevCommunitySeeder` is
restricted to the `dev` profile. Review the interest seeding behavior before
starting the production application if even these additive data writes are not
desired.

## Testing a cloud database connection (after authorization)

No TiDB connection test has been run. After an explicit authorization and only
after the target schema is prepared, use a MySQL client with identity
verification enabled. The `--password` option prompts for the password rather
than putting it in the command:

```text
mysql --host=your-tidb-cluster-hostname --port=4000 --user=your-tidb-username --password --ssl-mode=VERIFY_IDENTITY --database=growlink_ai --execute="SELECT 1;"
```

An application-level check is available at `GET /api/health`. It returns only
generic application/database status values; it does not include credentials,
connection strings, or exception messages. Starting the application also runs
the default interest initializer described above.
