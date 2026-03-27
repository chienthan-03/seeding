## 1. NestJS backend foundation

- [x] 1.1 Create `backend/` and scaffold NestJS (CLI or equivalent) with `AppModule`, `main.ts`, TypeScript config, and scripts for dev/start/build
- [x] 1.2 Install core dependencies: `@nestjs/config`, `@nestjs/bull`, `bullmq`, `prisma`, `@prisma/client`, `@nestjs/schedule`, `playwright`, `axios`, and dev typings as in the master plan
- [x] 1.3 Add `backend/.env.example` with `NODE_ENV`, `PORT`, `DATABASE_URL`, `REDIS_URL`
- [x] 1.4 Configure `main.ts`: `enableCors` for `http://localhost:5173` with `credentials: true`, `setGlobalPrefix('api')`, listen on `process.env.PORT || 3000`
- [x] 1.5 Verify `npm run start:dev` serves on port 3000 without errors

## 2. Prisma data layer

- [x] 2.1 Run `npx prisma init` under `backend/` and set datasource to PostgreSQL
- [x] 2.2 Author `prisma/schema.prisma` with models `Account`, `Proxy`, `Job`, `JobLog`, `Template`, `Setting` and enums per design (indexes, relations, `Job` cascade)
- [x] 2.3 Add `PrismaService` (extends `PrismaClient`, `onModuleDestroy` disconnect; lazy connect on first query) and global `PrismaModule` under `backend/src/common/database/`
- [x] 2.4 Import `ConfigModule.forRoot({ isGlobal: true })` and `PrismaModule` in `AppModule`
- [ ] 2.5 With Docker Postgres running (see section 3), run `npx prisma generate` and `npx prisma migrate dev --name init`; confirm tables exist

## 3. Docker Compose and local env

- [x] 3.1 Add root `docker-compose.yml` with `redis` (7-alpine, 6379, volume, healthcheck) and `postgres` (16-alpine, 5432, env for db/user/password, volume, healthcheck)
- [x] 3.2 Add root `.env` (or committed `.env.example` at root if `.env` is gitignored) with `DATABASE_URL` and `REDIS_URL` matching Compose defaults
- [ ] 3.3 Run `docker compose up -d`, confirm `docker compose ps` shows healthy services; verify `redis-cli ping` returns `PONG`
- [x] 3.4 Ensure `DATABASE_URL` in `backend/.env` matches running Postgres for migrations

## 4. React frontend shell

- [x] 4.1 Create `frontend/` with Vite React TypeScript template; install dependencies
- [x] 4.2 Install `@tanstack/react-router`, `@tanstack/react-query`, `axios`, `zustand`, `react-hook-form`, `zod`, `@hookform/resolvers`, `sonner`, dev `@tanstack/router-vite-plugin`
- [x] 4.3 Add Tailwind (`tailwindcss`, `postcss`, `autoprefixer`), run Tailwind init; run `shadcn` init (Slate, CSS variables)
- [x] 4.4 Configure `vite.config.ts`: plugins `react()` and `TanStackRouterVite()`, `resolve.alias` `@` → `./src`, `server.port` 5173
- [x] 4.5 Add `frontend/.env` with `VITE_API_URL=http://localhost:3000/api`
- [x] 4.6 Verify `npm run dev` serves the app on http://localhost:5173

## 5. Verification and hygiene

- [x] 5.1 Confirm backend CORS allows the Vite origin (manual browser or curl with Origin header if needed)
- [x] 5.2 Add or confirm `.gitignore` excludes root `backend/.env`, root `.env`, and `node_modules`; keep `.env.example` files safe to commit
- [ ] 5.3 Commit Phase 1 tree with conventional commits per team preference (optional — skipped: workspace is not a git repository)
