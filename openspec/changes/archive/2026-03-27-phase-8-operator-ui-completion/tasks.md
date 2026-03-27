## 1. Accounts — create flow



- [x] 1.1 Add Zod schema aligned with `CreateAccountDto` (`platform`, `username`, optional `displayName`, `cookies` JSON from textarea, optional `proxyId`, optional `dailyLimit`)

- [x] 1.2 Implement `AddAccountDialog` (or equivalent) with React Hook Form + shadcn `Dialog`, `Input`, `Select` for platform; wire submit to `accountsApi.create` via `useAccounts` mutation and invalidate `accounts` query

- [x] 1.3 Replace stub toast on "Add Account" with dialog open; on success: toast, close dialog, list refresh

- [x] 1.4 Run `npm run build` in `frontend`; manually create an account from UI and confirm row appears



## 2. Jobs — list, create, lifecycle



- [x] 2.1 Add `useJobs` hook: query `jobsApi.getAll`, mutations for pause / resume / cancel with query invalidation

- [x] 2.2 Implement jobs list UI with loading and empty states; show type, status, progress, target, account summary, timestamps

- [x] 2.3 Implement create job form matching `CreateJobDto` and `JobConfigDto` (account select, type, optional URLs/ids, template multi-select, `config` fields, optional `useAI` / `aiPrompt`, optional `scheduledFor` if in UI)

- [x] 2.4 Wire row actions Pause, Resume, Cancel with Sonner toasts; remove "later phase" placeholder copy

- [x] 2.5 Run `npm run build`; verify against running backend



## 3. Templates — CRUD



- [x] 3.1 Add `useTemplates` hook with list query and create/update/delete mutations

- [x] 3.2 Implement templates list (`GET /api/templates`) with name, platform, active, use count, content preview

- [x] 3.3 Implement create/edit dialog (`name`, `content`, optional `variables` JSON, `isActive`, optional `platform`) and delete with confirmation

- [x] 3.4 Remove placeholder copy; confirm build passes



## 4. Settings — view and edit



- [x] 4.1 Add `useSettings` hook with list query and per-key upsert mutation

- [x] 4.2 Render settings rows (key, description if present, value editing); masked or toggle-revealed sensitive values

- [x] 4.3 Wire save to `PUT /api/settings/:key` per backend contract; Sonner on success/failure

- [x] 4.4 Remove placeholder copy



## 5. Documentation and verification



- [x] 5.1 Update root `README.md` Usage: state Accounts/Templates/Jobs/Settings are manageable from UI; remove any "curl only" implication for those flows

- [x] 5.2 Re-run master plan Task 19 E2E steps; prefer UI for account creation where applicable; note any remaining API-only steps

- [x] 5.3 Align `docs/superpowers/specs/2026-03-27-facebook-tiktok-seeding-tool-design.md` §11.4 with shipped behavior

- [x] 5.4 Archive the OpenSpec change `phase-8-operator-ui-completion` when implementation is verified and merged



