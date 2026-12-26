# SBT Portal Java Backend

Java 21 + Spring Boot REST API with Spring Security/JWT, JPA/Hibernate, MySQL, Flyway migrations, validation, CORS, and the core SBT identity/catalog foundation.

## Run locally

Install Java 21 and Maven 3.9+, then create the `sbt` database and grant the supplied account access. The supplied account can connect to `mytaxfinder_db`, but it does not have `CREATE DATABASE` permission, so an administrator must run:

```sql
CREATE DATABASE sbt CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
GRANT ALL PRIVILEGES ON sbt.* TO 'mytaxuser'@'%';
FLUSH PRIVILEGES;
```

Copy `.env.example` to `.env` and set `DATABASE_PASSWORD` to the supplied password in your shell or deployment secret manager. Do not commit `.env`.

Then run:

```bash
cp .env.example .env
mvn spring-boot:run
```

Build and run:

```bash
mvn clean package
java -jar target/sbt-portal-api-1.0.0.jar
```

Health: `GET http://localhost:8080/api/health`

Auth endpoints:

- `POST /api/auth/register`
- `POST /api/auth/login`

Catalog endpoints:

- `GET /api/products`
- `GET /api/products/{id}`
- `POST /api/products` (Bearer JWT)
- `PATCH /api/products/{id}/status` (Bearer JWT)

Flyway applies `src/main/resources/db/migration/V1__sbt_core.sql` on startup. The schema covers users, organizations, stores, categories, products, and audit events; additional checkout/payment integrations should be added as their providers are selected. The existing `backend/` directory is a legacy Node/tRPC scaffold; `backend-java/` is the target Spring Boot REST backend for this specification.
