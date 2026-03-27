## Why

Phases 1–6 delivered infrastructure, APIs, workers, and a usable frontend, but fresh clones still lack default database rows, operator-facing setup docs, and a recorded final integration pass. Phase 7 closes the loop: repeatable seed data, a root README so the team can run the stack consistently, and an end-to-end verification aligned with `docs/superpowers/plans/2026-03-27-facebook-tiktok-seeding-tool.md` Tasks 17–19 and the product design in `docs/superpowers/specs/2026-03-27-facebook-tiktok-seeding-tool-design.md`.

## What Changes

- **Database seeding:** Add `backend/prisma/seed.ts` that upserts default `Setting` rows (API keys, Telegram, default delays as JSON) and creates sample `Template` rows for local/testing use; wire Prisma’s `seed` command and an `npm run seed` script; add `ts-node` (or equivalent) as needed for running the seed.
- **README:** Add a repository-root `README.md` with legal notice, features, tech stack, prerequisites, step-by-step install (Docker, backend migrate/seed/dev, frontend dev), URLs, usage overview, dev commands, project structure, and troubleshooting—matching the plan’s structure and this repo’s actual paths and env vars.
- **End-to-end verification:** Define and execute a checklist: services up (Docker, health, frontend), create account via API, confirm UI, create job via API, observe job/dashboard behavior, and document findings; optional final commit message convention for the verification step.

## Capabilities

### New Capabilities

- `database-seeding`: Prisma seed entrypoint, default settings and templates, idempotent upserts, `package.json` / Prisma seed wiring, and verification that `npm run seed` completes against the local DB.
- `project-readme`: Root `README.md` content, accuracy of commands and ports, alignment with `docker-compose` and `.env.example` files, and internal-use licensing notice.
- `e2e-verification`: Manual E2E script (curl + UI steps), success criteria for account and job flows, and recording of issues discovered during the pass.

### Modified Capabilities

- `prisma-data-layer`: Seed behavior is additive (no schema migration required for Phase 7 unless the team chooses to document seed in prisma config); requirement-level change is limited to “seed command produces baseline rows”—captured as a small delta if the canonical spec does not yet mention seeding.

## Impact

- **Code:** `backend/prisma/seed.ts`, `backend/package.json` (and possibly `tsconfig` if seed compilation needs adjustment); new `README.md` at repo root.
- **Dependencies:** Dev dependency for running TypeScript seed (e.g. `ts-node` or `tsx`) per project convention.
- **Operations:** Developers run seed after migrate; CI may later call seed for integration tests (out of scope unless tasks add it).
- **Specs:** Three new capability specs under `openspec/changes/phase-7-final-integration/specs/`; optional delta under `prisma-data-layer` if required by schema.
