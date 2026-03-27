## Why

Phase 1 delivered the NestJS foundation, Prisma data layer, Docker stack, and frontend shell. The product design ([2026-03-27-facebook-tiktok-seeding-tool-design.md](docs/superpowers/specs/2026-03-27-facebook-tiktok-seeding-tool-design.md)) and implementation plan ([2026-03-27-facebook-tiktok-seeding-tool.md](docs/superpowers/plans/2026-03-27-facebook-tiktok-seeding-tool.md)) require a usable HTTP API for accounts, templates, proxies, and settings, plus a BullMQ-backed job layer so later phases can run Facebook/TikTok workers without redesigning transport.

## What Changes

- Add a NestJS **Accounts** module: CRUD for `Account`, optional proxy link, pause action, aligned with Prisma models.
- Add **Templates**, **Proxies**, and **Settings** modules: CRUD (or key/value upsert for settings) backed by Prisma.
- Integrate **BullMQ** (`@nestjs/bullmq`): Redis connection from configuration, named queues for Facebook and TikTok, `QueueService` for enqueueing jobs, placeholder processors for future automation work.
- Wire new modules and `QueueModule` into `AppModule`; add dependencies and env usage as documented in `.env.example`.

## Capabilities

### New Capabilities

- `backend-accounts`: REST API for creating, listing, reading, updating, and deleting accounts; pause endpoint; includes related proxy data where applicable.
- `backend-templates`: REST API for template CRUD aligned with the `Template` Prisma model.
- `backend-proxies`: REST API for proxy CRUD aligned with the `Proxy` Prisma model.
- `backend-settings`: REST API to read all settings, read by key, and upsert key/value (with optional description).
- `bullmq-queue`: BullMQ registration, Redis connectivity from env, Facebook/TikTok queues, queue service API, and no-op/stub processors until Phase 3 implements real work.

### Modified Capabilities

- _(none)_ — Existing `nestjs-backend-foundation` requirements (global prefix, CORS, ConfigModule) remain unchanged; this change only extends the application with new routes and queue infrastructure.

## Impact

- **Code:** New directories under `backend/src/modules/` and `backend/src/queue/`; updates to `backend/src/app.module.ts`; possible `backend/package.json` for `@nestjs/bullmq`, `bullmq`, `ioredis`.
- **API:** New routes under `/api/accounts`, `/api/templates`, `/api/proxies`, `/api/settings` (consistent with global prefix from foundation spec).
- **Dependencies:** Redis must be reachable for BullMQ (already assumed in Docker Compose / `REDIS_URL`).
- **Systems:** No production deployment change beyond deploying workers/API with Redis available.
