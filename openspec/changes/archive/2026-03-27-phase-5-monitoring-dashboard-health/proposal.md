## Why

Operators need a single place to see whether the seeding stack is healthy and how much work succeeded today, without querying PostgreSQL or Redis by hand. Phase 5 (implementation plan Task 12) adds read-only monitoring APIs so the dashboard (Phase 6) and uptime checks can consume consistent aggregates and a lightweight liveness signal.

## What Changes

- Add a NestJS **Dashboard** module exposing `GET /api/dashboard/stats` (aggregate counts and today’s comment success metrics) and `GET /api/dashboard/recent` (last N job log lines with account context).
- Add a **Health** endpoint `GET /api/health` that verifies the API process can reach the database (e.g. `SELECT 1` via Prisma) and returns a structured status payload suitable for load balancers and scripts.
- Wire both modules into `AppModule` following existing global prefix and CORS patterns.
- **BREAKING**: None (new read-only endpoints only).

## Capabilities

### New Capabilities

- `backend-monitoring`: REST surface for dashboard aggregates (accounts/jobs/today’s logs), recent activity stream, and HTTP health/liveness including database connectivity.

### Modified Capabilities

- (none)

## Impact

- **Code**: New `backend/src/modules/dashboard/` (module, controller, service) and `backend/src/modules/health/` (controller, optionally a thin module); `app.module.ts` registers both.
- **Dependencies**: `PrismaService` for stats, recent logs, and DB ping; no new npm packages required for the baseline in the implementation plan.
- **Systems**: PostgreSQL read load for aggregates and health; optional future extension to Redis/BullMQ in health is out of scope unless specified in the change specs.
- **Specs**: New `openspec/specs/backend-monitoring/spec.md` (or under change `specs/backend-monitoring/spec.md` per schema).
