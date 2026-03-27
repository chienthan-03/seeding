## Why

Phase 5 exposed dashboard and health APIs; operators still need a usable web UI to navigate the app, call those endpoints consistently, and manage accounts. Phase 6 delivers the monitoring dashboard and accounts management surfaces so the internal tool is end-to-end operable from the browser, aligned with `docs/superpowers/specs/2026-03-27-facebook-tiktok-seeding-tool-design.md` §4 and implementation plan Tasks 13–16.

## What Changes

- **TanStack Router (file routes):** Root layout with sidebar navigation; index redirect to `/dashboard`; route files for dashboard, accounts, jobs, templates, and settings (placeholders acceptable where not yet implemented in later work); `main.tsx` wiring with generated route tree, React Query provider, and router registration.
- **API client:** Central Axios instance with `VITE_API_URL`, logging/error interceptors, and typed modules for accounts, jobs, templates, proxies, settings, and dashboard; shared TypeScript domain types mirroring backend enums and DTOs used by the UI.
- **Dashboard page:** Consumes `GET /api/dashboard/stats` and `GET /api/dashboard/recent` via React Query with periodic refetch; stat cards and recent-activity list using shadcn Card and Lucide icons.
- **Accounts page:** Table of accounts from `GET /api/accounts` (via `accountsApi`), status/health display, pause and delete actions via `useAccounts` hook with Sonner toasts; Add Account button present (full create flow can remain minimal or stubbed per tasks).

## Capabilities

### New Capabilities

- `frontend-routing-layout`: File-based TanStack Router tree, shared `Layout` and `Sidebar`, active link styling, and outlet for child routes; placeholder pages for secondary routes until dedicated phases.
- `frontend-api-client`: Axios base client, shared types in `frontend/src/types`, and namespaced API helpers for all REST resources the UI will call in Phases 6–7.
- `frontend-dashboard`: Dashboard route behavior—loading states, stats grid, recent activity feed, refetch intervals, dependency on backend-monitoring stats/recent contracts.
- `frontend-accounts`: Accounts route—list/query, table UI, mutations with cache invalidation, accessibility of actions, integration with `frontend-api-client` types.

### Modified Capabilities

- `react-frontend-shell`: Requirements already cover Vite, Router plugin, and dependencies; Phase 6 does not change those baseline requirements—only fulfills routing and data-fetching behavior that builds on the shell. No delta spec required unless implementation discovers a shell contract mismatch.

## Impact

- **Code:** Primarily `frontend/src/` (routes, components/layout, services, types, hooks); optional shadcn adds (`card`, `table`, `badge`, `button`, `dialog`) and `lucide-react`.
- **APIs:** Uses existing Nest endpoints under `/api` (accounts, dashboard stats/recent); no backend schema changes for Phase 6.
- **Dependencies:** Aligns with plan: `@tanstack/react-router`, `@tanstack/react-query`, `axios`, `sonner`, `lucide-react`, shadcn components as needed.
