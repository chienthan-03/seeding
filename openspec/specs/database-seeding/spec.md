# database-seeding Specification

## Purpose

Provide a repeatable Prisma seed that installs baseline settings and sample templates after migrations.
## Requirements
### Requirement: Prisma seed module

The system SHALL include a Prisma seed script at `backend/prisma/seed.ts` that uses `PrismaClient`, connects to the database configured by `DATABASE_URL`, and disconnects in a `finally` block after execution.

#### Scenario: Seed exits cleanly

- **WHEN** the operator runs the configured Prisma seed command against a migrated database
- **THEN** the process SHALL exit with code 0 on success and SHALL disconnect the Prisma client

### Requirement: Default settings rows

The seed script SHALL upsert baseline `Setting` rows for at least: `openrouter_api_key`, `telegram_bot_token`, `telegram_chat_id`, `default_delay_min`, and `default_delay_max`, with `value` stored as valid JSON (strings or numbers per key semantics) and human-readable `description` fields where applicable.

#### Scenario: Idempotent settings

- **WHEN** the seed script runs more than once
- **THEN** settings keys SHALL not multiply rows; upsert semantics SHALL preserve a single row per logical key

### Requirement: Sample templates

The seed script SHALL create at least two `Template` records suitable for local testing: one Facebook-oriented template with variables, and at least one additional template (platform optional per schema), with `isActive` true and valid `content` / `variables` JSON.

#### Scenario: Templates available for jobs

- **WHEN** seed completes successfully
- **THEN** the operator SHALL be able to query templates via the API or Prisma and use their IDs in job creation

### Requirement: Package scripts for seed

The backend `package.json` SHALL define `prisma.seed` pointing at the TypeScript seed entry (for example `ts-node prisma/seed.ts` or project-standard equivalent) and SHALL expose an `npm run seed` script that runs `prisma db seed`.

#### Scenario: npm run seed

- **WHEN** the operator runs `npm run seed` from `backend/` with `DATABASE_URL` set and migrations applied
- **THEN** the seed script SHALL execute without manual invocation of `ts-node` paths beyond what npm scripts encapsulate

