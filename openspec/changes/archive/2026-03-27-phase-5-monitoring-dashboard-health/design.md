## Context

The seeding backend already persists accounts, jobs, and job logs in PostgreSQL (Prisma) and runs work through BullMQ. Operators and the future React dashboard need **read-only** aggregates and a **database connectivity probe** without ad-hoc SQL or Redis CLI. Implementation plan Task 12 and the product design doc define `GET /api/dashboard/stats`, `GET /api/dashboard/recent`, and `GET /api/health` under the global `/api` prefix.

## Goals / Non-Goals

**Goals:**

- Implement `DashboardModule` with `DashboardService` and `DashboardController` exposing `GET /dashboard/stats` and `GET /dashboard/recent` (full paths `/api/dashboard/...` with global prefix).
- Implement `HealthController` at `GET /health` (`/api/health`) that runs a cheap Prisma query (`SELECT 1` or equivalent) and returns JSON describing overall status and database check result.
- Compute “today” metrics using **calendar-day boundaries in the server’s local timezone** for `JobLog.timestamp` filters, consistent with the reference implementation in the plan.
- Register modules in `AppModule` alongside existing feature modules.

**Non-Goals:**

- Frontend dashboard UI, React Query hooks, or API client changes (Phase 6).
- Redis/BullMQ queue depth or worker heartbeat in the health payload (called out in the long-form design doc as a possible enhancement—explicitly deferred unless a follow-up change adds it).
- Authentication or rate limiting on these endpoints (internal tool assumption unchanged).
- Telegram alerts or cron-based monitoring.

## Decisions

1. **Dashboard stats implementation**  
   Use Prisma aggregations/queries over `Account`, `Job`, and `JobLog` for the MVP metrics in the plan: active account count, total accounts, running jobs, total jobs, today’s successful vs failed log rows, and a derived success rate percentage (0 when there are no success or failure rows today).  
   **Rationale:** Matches Task 12 and existing schema; avoids loading unbounded rows for counts. Alternatives: raw SQL views—rejected for MVP consistency with Prisma elsewhere.

2. **Recent activity shape**  
   Return the **last 20** `JobLog` rows ordered by `timestamp` descending, each including denormalized fields needed for the dashboard list (`action`, `success`, account `username`, `platform`, `timestamp`, stable `id`).  
   **Rationale:** Aligns with design doc “last 20 actions”; bounded payload.

3. **Health endpoint semantics**  
   On successful DB check, return `status: "ok"` (or equivalent agreed string) and `database: "healthy"`. On failure, return `status: "error"`, `database: "unhealthy"`, and an `error` message suitable for operators (without leaking secrets). Prefer HTTP **503** when the database is unhealthy so load balancers can mark the instance down, while still returning JSON **OR** use **200** with `status: error` for maximum compatibility with naive uptime pings—**decision:** use **503** when DB is unhealthy and **200** when ok so probes distinguish degraded state.  
   **Rationale:** Better ops signal; document in spec.

4. **Module layout**  
   - `DashboardModule`: controller + service.  
   - Health: either a minimal `HealthModule` or a standalone controller registered in `AppModule`; prefer a small `HealthModule` for symmetry and future providers (e.g. Redis check).  
   **Rationale:** Keeps boundaries clear for later extensions.

## Risks / Trade-offs

- **[Risk] Heavy stats queries on large tables.**  
  **Mitigation:** Use counts/filters indexed by `JobLog.timestamp` and `Job.status`; revisit with aggregate tables if data grows.

- **[Risk] Timezone ambiguity for “today”.**  
  **Mitigation:** Document server-local day boundary in spec; future option is configurable TZ via env.

- **[Risk] Health only checks DB.**  
  **Mitigation:** Acceptable for Task 12; Redis outages surface via workers/jobs instead—call out in Open Questions if product needs composite health.

## Migration Plan

- Deploy backend only; **no Prisma schema migration** if endpoints are read-only over existing models.
- Rollback: remove module imports and controllers; no data migration.

## Open Questions

- Whether `/api/health` should eventually include Redis/BullMQ checks (deferred).
- Exact HTTP status for health failure (503 vs 200) if a legacy monitor expects 200-only—resolved in spec toward 503 on DB failure.
