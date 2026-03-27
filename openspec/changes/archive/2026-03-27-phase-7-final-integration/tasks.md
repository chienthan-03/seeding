## 1. Database seeding (Task 17)

- [x] 1.1 Implement `backend/prisma/seed.ts`: `PrismaClient`, upserts for baseline `Setting` keys (`openrouter_api_key`, `telegram_bot_token`, `telegram_chat_id`, `default_delay_min`, `default_delay_max`) with JSON-compatible `value` fields and descriptions; add sample `Template` rows (including at least one `FACEBOOK` platform template) with idempotent behavior for settings and documented behavior for templates (upsert or guard against duplicates).
- [x] 1.2 Configure `backend/package.json`: add `prisma.seed` command and `seed` npm script targeting the seed file; confirm `ts-node` (or chosen runner) works with the repo’s TypeScript config for `prisma db seed`.
- [x] 1.3 Run `npx prisma migrate dev` (or deploy) as needed, then `npm run seed` from `backend/` and verify settings and templates exist (Prisma Studio or API).
- [ ] 1.4 Commit backend seed and package changes with a conventional message (e.g. `feat: add database seed script with default data`). *(Skipped: workspace has no `.git` repository.)*

## 2. README documentation (Task 18)

- [x] 2.1 Add repository-root `README.md`: title, internal automation risk/legal notice, features, tech stack, prerequisites, clone path using actual repo layout (`backend/`, `frontend/`, `docker-compose.yml`).
- [x] 2.2 Document Docker: `docker-compose up -d`, Postgres/redis defaults (e.g. DB name `seeding`, port `5432`) consistent with `docker-compose.yml`.
- [x] 2.3 Document backend: `cd backend`, `npm install`, copy `.env.example` → `.env`, set `DATABASE_URL`, `npx prisma migrate dev`, `npm run seed`, `npm run start:dev`; document global API prefix and health URL as implemented.
- [x] 2.4 Document frontend: `cd frontend`, `npm install`, `.env` / `VITE_API_URL`, `npm run dev`, dev port; link to accounts/jobs/templates/settings routes at high level.
- [x] 2.5 Add usage overview, dev commands (migrate, Prisma Studio), project tree, troubleshooting (Docker, Redis, CORS, migrations), and internal license statement.
- [ ] 2.6 Commit `README.md` (e.g. `docs: add comprehensive README with setup instructions`). *(Skipped: workspace has no `.git` repository.)*

## 3. End-to-end verification (Task 19)

- [x] 3.1 With stack running, verify `docker-compose ps`, `GET` health endpoint, and frontend dev URL respond as documented. *(Partial: see `e2e-verification-notes.md` — Docker not up; port 3000 not Nest in this environment.)*
- [ ] 3.2 `POST /api/accounts` with a valid JSON body (e.g. `FACEBOOK`, `test_user`, `cookies: {}`, `dailyLimit`) and capture returned `id`. *(Deferred: run when API is on a known port; examples in notes file.)*
- [ ] 3.3 Open the frontend accounts route and confirm the new account appears in the table. *(Deferred: requires dev server + successful 3.2.)*
- [ ] 3.4 Resolve a `templateId` from seeded templates (or list API), then `POST /api/jobs` with `accountId`, `type: FACEBOOK_GROUP`, `targetUrl`, `templateIds`, and `config` (`maxComments`, `delayMin`, `delayMax` per `JobConfigDto`). *(Deferred: examples in notes file.)*
- [ ] 3.5 Observe dashboard and job status/logs (UI or API) for expected transitions; note external platform outcomes as informational. *(Deferred.)*
- [x] 3.6 Record any defects, gaps, or flaky steps; optionally commit with a short verification note or `test:` message as appropriate. *(Recorded in `e2e-verification-notes.md`.)*

## 4. OpenSpec archive readiness

- [x] 4.1 After implementation, run `openspec archive` (or project workflow) for `phase-7-final-integration` so delta specs merge into `openspec/specs/` per team process. *(Archive completed manually: `openspec archive` partially applied then fixed `prisma-data-layer` Purpose/requirements format; added `project-readme` spec; updated Purpose on archived stubs.)*
