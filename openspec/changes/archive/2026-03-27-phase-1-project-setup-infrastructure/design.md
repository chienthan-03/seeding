## Context

The product is an internal NestJS + React monorepo for Facebook/TikTok comment automation (see `docs/superpowers/specs/2026-03-27-facebook-tiktok-seeding-tool-design.md`). Phase 1 only establishes the repo layout, database schema persistence, local infra, and a frontend shell—no business modules, BullMQ wiring, or Playwright workers yet. Constraints: align with the master implementation plan (Tasks 1–4), use PostgreSQL + Prisma (not SQLite for this phase), Vite on 5173, API on 3000 with `/api` prefix.

## Goals / Non-Goals

**Goals:**

- Runnable NestJS app with CORS for `http://localhost:5173`, global prefix `api`, and `ConfigModule.forRoot({ isGlobal: true })`.
- Prisma schema matching the agreed domain models and enums; global `PrismaModule` / `PrismaService` with connect/disconnect lifecycle; initial migration applied against Compose Postgres.
- `docker-compose.yml` at repo root with Redis 7 and Postgres 16, healthchecks, named volumes, and documented connection URLs.
- React + Vite + TypeScript frontend with TanStack Router Vite plugin, path alias `@` → `src`, Tailwind + shadcn (Slate, CSS variables), and `VITE_API_URL` defaulting to `http://localhost:3000/api`.

**Non-Goals:**

- REST controllers for accounts, jobs, templates, proxies, or settings.
- BullMQ queues, scheduled jobs, Playwright, or OpenRouter integration.
- Production deployment, Kubernetes, or managed DB provisioning.
- Authentication/authorization for the API or dashboard.

## Decisions

| Decision | Choice | Rationale | Alternatives considered |
|----------|--------|-----------|-------------------------|
| Nest bootstrap | `nest new` in `backend/` with CLI-managed structure | Matches plan and community defaults; `skip-install` then install deps if needed to control versions | Plain Express: faster but diverges from later Nest modules |
| DB for Phase 1 | PostgreSQL via Docker only | Matches production and Prisma migrations; Redis already required for later BullMQ | SQLite: simpler but schema/json and migrations differ from target |
| Env files | `backend/.env.example` + root `.env` for Compose URLs | Clear separation: app vs orchestration; developers copy/example as needed | Single root `.env` only: couples backend path to monorepo root |
| Frontend tooling | Vite + TanStack Router plugin + shadcn | Per design doc; file-based routing ready for dashboard | CRA: deprecated; Next.js: out of scope for agreed stack |
| Docker Compose version | `version: '3.8'` as in plan | Matches plan snippet | Compose v2 often omits `version`; either works locally |

## Risks / Trade-offs

- **Risk:** `nest new .` in a non-empty folder can conflict with manual `npm init` steps in the plan → **Mitigation:** Prefer official Nest CLI flow; if the folder already has files, scaffold into a temp dir and merge, or use `nest new backend` from parent.
- **Risk:** `.env` with secrets committed → **Mitigation:** `.gitignore` root `.env`; commit only `.env.example` patterns; document in README.
- **Risk:** Prisma migrate before Postgres is up → **Mitigation:** Document order: `docker compose up -d` then `prisma migrate dev`.
- **Trade-off:** Installing BullMQ/Playwright in Phase 1 (per plan) increases install size before use → Accept for single `npm install` story later; no code paths required yet.

## Migration Plan

1. Add `backend/` and verify `npm run start:dev` on port 3000.
2. Start Docker Compose; confirm `pg_isready` and `redis-cli ping`.
3. Run `npx prisma migrate dev` from `backend/` against `DATABASE_URL`.
4. Add `frontend/`; verify `npm run dev` on 5173 and CORS from browser to API origin.
5. Rollback: stop containers, remove volumes only if full reset (`docker compose down -v`); code rollback via version control.

## Open Questions

- Whether to add a minimal `GET /api/health` in Phase 1 for frontend smoke tests (optional; not in original Tasks 1–4).
- Whether root `package.json` workspaces are introduced in Phase 1 or deferred (plan does not require them).
