## 1. Dashboard module

- [x] 1.1 Add `DashboardService` with `getStats()` using Prisma: account totals, active accounts, job totals, running jobs, and today’s `JobLog` counts (local calendar day) with `successRate` 0 when no rows today
- [x] 1.2 Add `getRecentActivity()` returning up to 20 `JobLog` rows ordered by `timestamp` desc, including related job → account `username` and `platform`
- [x] 1.3 Add `DashboardController` with `GET /dashboard/stats` and `GET /dashboard/recent` (respecting global `/api` prefix)
- [x] 1.4 Add `DashboardModule` declaring controller and service; import `PrismaModule` only if not already global

## 2. Health module

- [x] 2.1 Add `HealthController` with `GET /health` running `prisma.$queryRaw` (or equivalent) for DB liveness
- [x] 2.2 Return **200** JSON with `status`, `timestamp` (ISO-8601), and `database: "healthy"` on success; on failure return **503** with `status: "error"`, `database: "unhealthy"`, `timestamp`, and safe `error` message
- [x] 2.3 Wrap controller in `HealthModule` (or equivalent) for clean registration

## 3. Application wiring and verification

- [x] 3.1 Register `DashboardModule` and `HealthModule` in `AppModule`
- [x] 3.2 Manually verify: `curl` or HTTP client to `GET /api/dashboard/stats`, `GET /api/dashboard/recent`, `GET /api/health` with backend and DB running; confirm JSON shapes match `specs/backend-monitoring/spec.md`
