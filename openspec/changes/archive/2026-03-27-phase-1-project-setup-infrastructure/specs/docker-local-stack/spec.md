## ADDED Requirements

### Requirement: Redis service

The system SHALL define a Docker Compose service `redis` using `redis:7-alpine`, exposing port `6379` to the host, with a named volume for data persistence and a healthcheck that succeeds when Redis accepts `PING`.

#### Scenario: Redis healthy after compose up

- **WHEN** the operator runs `docker compose up -d` and waits for health
- **THEN** `redis-cli ping` against localhost SHALL return `PONG`

### Requirement: PostgreSQL service

The system SHALL define a Docker Compose service `postgres` using `postgres:16-alpine`, exposing port `5432`, with environment variables for database name, user, and password, a named data volume, and a healthcheck using `pg_isready`.

#### Scenario: Postgres healthy after compose up

- **WHEN** the operator runs `docker compose up -d` and waits for health
- **THEN** PostgreSQL SHALL accept connections with the configured credentials

### Requirement: Documented connection strings

The system SHALL provide a root-level `.env` (or equivalent documented template) that sets `DATABASE_URL` and `REDIS_URL` consistent with Compose service defaults for local development.

#### Scenario: Backend connects to Compose services

- **WHEN** backend `.env` uses the documented `DATABASE_URL` and `REDIS_URL` with Compose running
- **THEN** Prisma and future Redis clients SHALL connect without manual port/host guessing

### Requirement: Named volumes

The system SHALL declare named volumes for Redis and PostgreSQL data so container restarts do not wipe databases by default.

#### Scenario: Restart preserves data

- **WHEN** containers are stopped and started without `down -v`
- **THEN** persisted PostgreSQL and Redis data SHALL remain
