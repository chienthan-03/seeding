## 1. TanStack Router and layout (Plan Task 13)

- [x] 1.1 Add file routes: `__root.tsx` (Layout + Outlet), `index.tsx` (redirect to `/dashboard`), `dashboard.tsx`, `accounts.tsx`, `jobs.tsx`, `templates.tsx`, `settings.tsx` with placeholder content for non-dashboard/accounts routes
- [x] 1.2 Implement `components/layout/Layout.tsx` and `Sidebar.tsx` with links to `/dashboard`, `/accounts`, `/jobs`, `/templates`, `/settings` and active-state styling
- [x] 1.3 Wire `main.tsx`: `QueryClientProvider`, `createRouter` with generated `routeTree`, `defaultPreload: 'intent'`, `RouterProvider`, and `@tanstack/react-router` `Register` module augmentation
- [x] 1.4 Verify dev: navigate all sidebar targets without errors; `/` lands on `/dashboard`

## 2. API client and types (Plan Task 14)

- [x] 2.1 Add `frontend/src/types/index.ts` with `Platform`, `AccountStatus`, `JobStatus`, `JobType`, and interfaces `Account`, `Proxy`, `Job`, `Template`, `DashboardStats` aligned with backend usage
- [x] 2.2 Add `frontend/src/services/api.ts`: shared Axios instance (`VITE_API_URL`, timeout), request/response interceptors, exports `accountsApi`, `jobsApi`, `templatesApi`, `proxiesApi`, `settingsApi`, `dashboardApi`, default export

## 3. Dashboard page (Plan Task 15)

- [x] 3.1 Add shadcn `card` and install `lucide-react` if not already present
- [x] 3.2 Implement `routes/dashboard.tsx`: `useQuery` for stats (`refetchInterval` ~10s) and recent activity (~5s), loading state, four stat cards, recent activity list with success/fail indicator and timestamps

## 4. Accounts page and hooks (Plan Task 16)

- [x] 4.1 Add shadcn `table`, `badge`, `button`, and `dialog` (per plan) for accounts UI
- [x] 4.2 Implement `hooks/useAccounts.ts` with list query and pause/delete mutations, query invalidation, Sonner toasts
- [x] 4.3 Implement `routes/accounts.tsx`: header with Add Account button, table with platform/username/status/health/daily limit/last used/actions
- [x] 4.4 Mount Sonner `Toaster` in `main.tsx` (e.g. top-right); verify pause/delete toasts and list refresh

## 5. Verification

- [ ] 5.1 Manual pass: with Nest backend and `VITE_API_URL` set, confirm dashboard stats/recent and accounts CRUD/pause against `/api`
