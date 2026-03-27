## Context

The repo already has a Vite + React + TanStack Router **plugin** setup (`react-frontend-shell`). Backend Phase 5 delivers `GET /api/dashboard/stats`, `GET /api/dashboard/recent`, and accounts CRUD under `GET /api/accounts` (see `openspec/specs/backend-monitoring` and `backend-accounts`). Phase 6 implements the first real operator UI: navigation shell, typed HTTP client, dashboard metrics, and accounts table—matching `docs/superpowers/plans/2026-03-27-facebook-tiktok-seeding-tool.md` Tasks 13–16.

## Goals / Non-Goals

**Goals:**

- File-based TanStack Router with a single root layout (sidebar + main), `/` redirecting to `/dashboard`, and coherent placeholder routes for jobs, templates, and settings until later phases.
- One Axios instance (`VITE_API_URL`, 30s timeout) with request/response interceptors for debug logging and centralized error logging; namespaced API objects and shared TypeScript types aligned with Prisma-backed JSON.
- Dashboard route: React Query queries for stats + recent activity, refetch intervals (e.g. 10s / 5s per plan), loading UI, stat cards, recent list.
- Accounts route: list via React Query, mutations for pause/delete with query invalidation and Sonner toasts; table with platform, username, status, health bar, daily usage, last used; `Toaster` in app root.

**Non-Goals:**

- Full “Add account” dialog with cookie upload and validation (button may open stub or deferred to follow-up).
- Jobs/Templates/Settings feature pages beyond placeholders.
- Authentication or route guards (internal tool; no auth in design).
- Changing backend API contracts or adding new endpoints.

## Decisions

1. **TanStack Router file routes + generated route tree** — Use `@tanstack/router-vite-plugin` and `routeTree.gen` (or project-equivalent generated file) as in the master plan, with `createRouter({ routeTree, defaultPreload: 'intent' })` and module augmentation for `Register`. **Alternatives:** manual route object (rejected: more drift from file layout). **Rationale:** Matches Phase 1 shell and official file-route pattern.

2. **React Query as the only server-state layer for Phase 6** — Use `useQuery` / `useMutation` with stable query keys (`dashboard-stats`, `dashboard-recent`, `accounts`). **Alternatives:** Zustand for server cache (rejected: duplicates Query). Zustand remains available for future client-only UI state.

3. **API surface in `services/api.ts`** — Export `default api` plus `accountsApi`, `jobsApi`, `templatesApi`, `proxiesApi`, `settingsApi`, `dashboardApi` even if some screens are placeholders, so later tasks only add consumers. **Alternatives:** one giant hook file (rejected: harder to test and navigate).

4. **shadcn primitives** — Add Card (dashboard), Table/Badge/Button/Dialog (accounts) via CLI per plan; use Lucide for icons. **Alternatives:** raw HTML (rejected: inconsistent with shell).

5. **Sonner for mutations** — Toasts on success/error for accounts mutations; align with dependency already listed in `react-frontend-shell`.

## Risks / Trade-offs

- **[Risk]** Backend response shape differs slightly from hand-written frontend types → **Mitigation:** type the `data` from Axios responses at boundaries or narrow fields the UI reads; adjust types when integration fails tests or manual QA.
- **[Risk]** Refetch intervals add load on small deployments → **Mitigation:** keep intervals in the 5–15s range; document tuning in env or constants later.
- **[Trade-off]** “Add Account” may be non-functional in Phase 6 → **Mitigation:** proposal allows stub; spec can require visible affordance without full create flow.

## Migration Plan

- **Deploy:** Ship frontend-only changes; ensure `VITE_API_URL` points to deployed API; no DB migration.
- **Rollback:** Revert frontend commit; backend unchanged.

## Open Questions

- Whether pause/delete should use confirmation dialogs for destructive actions (recommended for delete; optional enhancement post–Phase 6).
