## Context

The seeding tool repo has a working NestJS backend with Prisma, Redis/Postgres via Docker, BullMQ workers, and a Vite/React frontend (Phases 1–6). There is no root `README.md`, no `prisma/seed.ts`, and no documented final integration pass. The implementation plan (Tasks 17–19) prescribes a Prisma seed, a comprehensive README, and manual E2E steps using curl and the browser.

## Goals / Non-Goals

**Goals:**

- Provide an idempotent Prisma seed that installs baseline `Setting` and sample `Template` rows so new environments are usable immediately after `migrate`.
- Document clone → Docker → migrate → seed → run (backend + frontend) with accurate ports and env files for this monorepo layout (`backend/`, `frontend/`, `docker-compose.yml` at repo root).
- Define a repeatable manual E2E checklist (health, account API, accounts UI, job API, dashboard/job observability) with a place to record defects found during the pass.

**Non-Goals:**

- Automated Playwright/Cypress suites or CI pipelines for E2E (manual verification only unless a later change adds tooling).
- Production deployment runbooks, Kubernetes, or secrets management beyond pointing to `.env.example`.
- Changing core product behavior of jobs, workers, or APIs except where seed/README/E2E docs require accurate examples.

## Decisions

1. **Seed implementation:** Use `backend/prisma/seed.ts` executed via Prisma’s native seed hook (`package.json` → `prisma.seed`). The repo already includes `ts-node` in `devDependencies`; wire `npx prisma db seed` / `npm run seed` per Prisma docs. Prefer `upsert` for settings (keyed by `Setting.key`) so re-runs are safe; use `create` for templates or upsert by a deterministic approach if duplicate names must be avoided—if templates are created on every run without upsert, document one-time seed expectation or switch to find-first/create pattern to avoid duplicates.

2. **JSON values for `Setting.value`:** Schema uses `Json` for `value`. Store string settings as JSON strings (`""`), numeric defaults as JSON numbers, consistent with how the settings API reads/writes values.

3. **README location and tone:** Single `README.md` at repository root (not only `backend/README.md`) so GitHub landing page and clones see setup first. Include legal/automation risk notice per plan. Use actual folder name `seeding` or generic `<repo-root>` if the remote URL is unknown—avoid inventing a wrong clone path.

4. **E2E scope:** Manual checklist only: document exact curl payloads aligned with current DTOs (`CreateAccountDto`, job creation). Operators substitute IDs from seed/API responses. Job execution may complete, fail, or remain queued depending on worker/network; the design records “observe status transitions and logs” as success criteria, not guaranteed social-platform success.

5. **Prisma data layer delta:** Add a single **ADDED** requirement (via delta spec) that the project SHALL expose a configured seed entrypoint—without rewriting existing Prisma requirements—so archive merges stay clear.

## Risks / Trade-offs

- **Risk:** Seed creates duplicate templates on every run → **Mitigation:** Use upsert keys or delete-and-recreate only in dev; document behavior in spec.
- **Risk:** README drifts from code (ports, env var names) → **Mitigation:** Cross-check `main.ts` global prefix, `vite.config`, `.env.example` files during implementation.
- **Risk:** E2E against real Facebook URLs fails unpredictably → **Mitigation:** Checklist treats API/UI consistency as primary; external platform outcomes are non-blocking for “integration verified” if documented.

## Migration Plan

- **Deploy order:** Merge seed + README + spec artifacts; developers pull, `docker-compose up -d`, `npx prisma migrate deploy` (or `dev`), `npm run seed`, start apps, run E2E checklist once.
- **Rollback:** Revert commit; seed is additive data only (manual row cleanup if needed).

## Open Questions

- Whether template seed should be strictly idempotent (recommended: yes, via unique name lookup or seed-only flag in env)—resolve during `/opsx:apply` implementation if duplicate rows appear.
