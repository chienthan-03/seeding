## Purpose

PostgreSQL data layer for the seeding backend: Prisma schema, migrations, global `PrismaService`, Nest integration, and configured database seed entrypoint.

## Requirements

### Requirement: PostgreSQL datasource

The system SHALL define a Prisma datasource in `backend/prisma/schema.prisma` using provider `postgresql` and connection URL from `DATABASE_URL`.

#### Scenario: Schema validates against Postgres

- **WHEN** Prisma commands run with `DATABASE_URL` pointing at a running PostgreSQL instance
- **THEN** `prisma migrate` and `prisma generate` SHALL succeed without provider mismatch

### Requirement: Domain schema completeness

The system SHALL define Prisma models and enums for `Account`, `Proxy`, `Job`, `JobLog`, `Template`, and `Setting` with fields and relationships consistent with the product design (including indexes and cascade rules where specified).

#### Scenario: Initial migration creates tables

- **WHEN** the operator runs the initial migration against an empty database
- **THEN** tables and enums SHALL exist for all listed models

### Requirement: Global Prisma module

The system SHALL provide a `PrismaService` that extends `PrismaClient`, disconnects cleanly on module destroy, and `PrismaModule` SHALL be global and export `PrismaService`. The client MAY connect lazily on first database operation so the HTTP server can boot when Postgres is not yet running locally.

#### Scenario: Database client is available to modules

- **WHEN** a feature injects `PrismaService` and runs a query against a reachable database
- **THEN** the operation SHALL use a connected Prisma client

### Requirement: AppModule integration

The system SHALL import `PrismaModule` in `AppModule` together with global `ConfigModule`.

#### Scenario: Prisma injectable in future modules

- **WHEN** a future feature module declares a provider that needs database access
- **THEN** it SHALL inject `PrismaService` without re-importing database wiring

### Requirement: Migrations and generated client

The system SHALL include an initial Prisma migration and generated client such that `prisma generate` produces a usable `@prisma/client` for the backend.

#### Scenario: CI or local build

- **WHEN** a developer runs generate after clone
- **THEN** TypeScript types for the schema SHALL be available to the backend

### Requirement: Prisma seed configuration

The project SHALL configure Prisma’s seed command in `backend/package.json` (or Prisma-recognized configuration) so that `prisma db seed` invokes the TypeScript seed entrypoint without ad-hoc manual steps, assuming migrations have been applied.

#### Scenario: Documented seed path

- **WHEN** a developer runs `npx prisma db seed` from `backend/`
- **THEN** Prisma SHALL execute the repository’s seed script using the configured command
