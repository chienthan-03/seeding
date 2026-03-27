## Why

The Facebook & TikTok seeding tool needs a reproducible foundation before feature work: a typed API surface, persisted domain data, local Redis/PostgreSQL for queues and storage, and a dashboard shell aligned with the agreed stack. Phase 1 establishes that baseline so later phases can implement accounts, jobs, workers, and UI features against stable contracts.

## What Changes

- Add a NestJS backend under `backend/` with global `api` prefix, CORS for the Vite dev origin, `ConfigModule`, and `.env.example` documenting `DATABASE_URL`, `REDIS_URL`, and `PORT`.
- Integrate Prisma with PostgreSQL: full schema (Account, Proxy, Job, JobLog, Template, Setting per design), `PrismaService` / global `PrismaModule`, generated client, and an initial migration.
- Add root `docker-compose.yml` for Redis 7 and PostgreSQL 16 with healthchecks and named volumes; provide root `.env` (or documented env) matching Prisma connection strings for local dev.
- Add a React 18 + TypeScript + Vite frontend under `frontend/` with TanStack Router (Vite plugin), TanStack Query, TailwindCSS, shadcn/ui (Slate), path alias `@/`, dev server on port 5173, and `VITE_API_URL` pointing at the Nest API.

## Capabilities

### New Capabilities

- `nestjs-backend-foundation`: HTTP API bootstrap—NestJS app structure, CORS, global prefix `api`, configuration from environment, health of the dev server.
- `prisma-data-layer`: PostgreSQL datasource, Prisma schema matching the product ERD, global Prisma module/service, migrations and client generation for local and CI use.
- `docker-local-stack`: Docker Compose services for Redis and PostgreSQL with persistent volumes and healthchecks; env wiring for `DATABASE_URL` and `REDIS_URL`.
- `react-frontend-shell`: Vite + React + TS app with TanStack Router, React Query, Zustand, RHF+Zod, Tailwind + shadcn/ui, API base URL via env, dev port 5173.

### Modified Capabilities

- (none — no existing `openspec/specs/` capabilities yet)

## Impact

- **New directories:** `backend/`, `frontend/`, root `docker-compose.yml` and env samples.
- **Dependencies:** Node 20+, Docker Desktop (or compatible runtime) for local DB/Redis; npm packages per master plan (NestJS, Prisma, BullMQ deps installed in Phase 1 where listed, Playwright/OpenRouter wired in later phases).
- **APIs:** No public product REST endpoints required for Phase 1 beyond a running Nest process; frontend calls `VITE_API_URL` for future routes.
- **Systems:** Developers run Postgres + Redis via Compose before `prisma migrate`; CI can use the same Compose pattern or service containers.
