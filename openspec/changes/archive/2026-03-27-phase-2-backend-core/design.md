## Context

Phase 1 is in place: NestJS app with global prefix `api`, `ConfigModule`, `PrismaService`, and Prisma models for `Account`, `Proxy`, `Template`, `Setting`, `Job`, and `JobLog`. Redis runs via Docker Compose for future use. The product design and Phase 2 plan ([Tasks 5–7](docs/superpowers/plans/2026-03-27-facebook-tiktok-seeding-tool.md)) define REST modules for core entities and a BullMQ layer so Phase 3+ can attach Playwright workers without changing queue names or Redis wiring.

**Constraints:** Internal tool; align with existing Prisma schema (no schema changes in this change unless strictly required). Use NestJS patterns already used in `backend/`.

## Goals / Non-Goals

**Goals:**

- Expose stable REST endpoints for accounts, templates, proxies, and settings, backed by Prisma, with DTOs and validation consistent with NestJS conventions.
- Register BullMQ with Redis configuration from environment, expose `facebook` and `tiktok` queues, provide a `QueueService` for enqueueing jobs with sensible retry/backoff defaults, and register placeholder processors that complete successfully.
- Keep modules testable and ready for `JobsModule` and workers in later phases.

**Non-Goals:**

- Real browser automation, OpenRouter calls, or job execution logic inside processors (Phase 3+).
- Authentication/authorization on these routes (future change).
- Encrypting `cookies` at rest beyond storing as `Json` in PostgreSQL (future hardening).
- Admin UI for queues (Bull Board, etc.).

## Decisions

1. **Module layout** — One Nest feature module per domain (`AccountsModule`, `TemplatesModule`, `ProxiesModule`, `SettingsModule`, `QueueModule`) under `backend/src/modules/` and `backend/src/queue/`, imported from `AppModule`. Matches plan and keeps boundaries clear.

2. **DTOs and validation** — Use `class-validator` / `class-transformer` on DTOs (global `ValidationPipe` if not already present) instead of `any` in controllers, so payloads match Prisma enums and optional fields.

3. **Accounts API** — Follow plan: `POST/GET/PATCH/DELETE` on `/accounts`, `GET /accounts/:id`, `PATCH /accounts/:id/pause`. List/detail include `proxy` where relevant; detail may include `jobs` for observability. `dailyLimit` default 50 on create if omitted.

4. **Templates / Proxies** — Full CRUD with DTOs reflecting Prisma fields (e.g. `Template`: name, content, variables, isActive, platform; `Proxy`: host, port, credentials, status, country).

5. **Settings** — Keyed by string `key`; use upsert for create/update. Expose `GET /settings`, `GET /settings/:key`, and `PUT` or `PATCH` for upsert (single route design chosen at implementation to avoid duplicate semantics).

6. **BullMQ configuration** — Use `ConfigService` to build Redis connection from `REDIS_URL` (preferred) or `REDIS_HOST` / `REDIS_PORT`, consistent with `nestjs-backend-foundation` `.env.example`. Avoid hardcoding `localhost:6379` in code.

7. **Processors** — Extend `WorkerHost` with `@Processor('facebook')` and `@Processor('tiktok')` (or queue-name-aligned decorators per `@nestjs/bullmq` docs). Job name `comment` for add operations matches plan; processors log and return success stub.

8. **Queue service job control** — The plan sketches `pause`/`resume` on BullMQ `Job` objects; BullMQ’s API differs by version. Implementation SHALL use supported BullMQ APIs (e.g. remove job, or document queue-level pause) so behavior is correct; if per-job pause is not applicable, expose only documented operations in `QueueService` and adjust tasks accordingly.

## Risks / Trade-offs

- **[Risk] Invalid enum or JSON payloads** → Mitigation: validation pipes and typed DTOs; Prisma errors mapped to 400 where practical.
- **[Risk] Redis unavailable at startup** → Mitigation: document dev dependency on Redis; optional health check later; fail fast in dev when connection cannot be established.
- **[Risk] Exposing `cookies` via API** → Mitigation: acceptable for internal MVP; document in non-goals that transport security and encryption are follow-ups.

## Migration Plan

- **Deploy:** Merge after tests; ensure `REDIS_URL` (or host/port) is set wherever the API runs; run `npm install` for new packages.
- **Rollback:** Revert commit; no DB migration required if schema unchanged.

## Open Questions

- Whether to add a global `ValidationPipe` in `main.ts` if missing (recommended default: `whitelist: true`, `forbidNonWhitelisted: true`).
