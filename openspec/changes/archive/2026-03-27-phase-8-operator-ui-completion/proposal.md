## Why

Phases 6–7 delivered the dashboard shell, API client, and accounts list (pause/delete), but Jobs, Templates, and Settings routes remained placeholders and “Add Account” was stubbed. Operators still cannot run the full README workflow from the browser alone. Phase 8 (Parser 8) closes that product gap so internal operators can manage accounts, jobs, templates, and settings through the UI without relying on Swagger or `curl` for routine flows.

## What Changes

- **Accounts:** Replace the stubbed “Add Account” action with a real create flow: Zod validation aligned with `CreateAccountDto`, React Hook Form + shadcn dialog, `POST /api/accounts`, cache invalidation, and user-facing JSON parse errors for cookies.
- **Jobs:** Implement the jobs route: list with loading/empty states, create job form mapped to `CreateJobDto` (account select, type, templates, config, optional AI fields if exposed), row actions for pause / resume / cancel wired to existing `jobsApi`, Sonner feedback.
- **Templates:** List templates from `GET /api/templates`; create/edit dialogs and delete with confirmation; map to create/update DTOs.
- **Settings:** List settings from `GET /api/settings`; edit values (and description where supported) via `PUT /api/settings/:key`; masked or toggle-visible values for sensitive keys.
- **Documentation:** Update root `README.md` Usage so browser-first management is clear; align `docs/superpowers/specs/2026-03-27-facebook-tiktok-seeding-tool-design.md` §11.4 after ship; refresh E2E verification notes to prefer UI paths where applicable.
- **Non-goals:** Proxies CRUD UI, calendar/scheduler UI, multi-step platform wizards beyond existing DTOs (per master design §11.4).

## Capabilities

### New Capabilities

- `frontend-jobs-page`: Jobs route—list/query, create job form, lifecycle mutations (pause/resume/cancel), integration with `jobsApi` and shared types.
- `frontend-templates-page`: Templates route—list, CRUD dialogs, delete confirmation, integration with `templatesApi`.
- `frontend-settings-page`: Settings route—list keys, edit and save per key, sensitive-value UX.

### Modified Capabilities

- `frontend-accounts`: Replace “Add Account MAY be deferred” with a normative create-account flow (dialog, validation, API).
- `project-readme`: Usage/operations wording SHALL reflect that Accounts, Templates, Jobs, and Settings are manageable from the UI (no “curl only” implication for those flows).
- `e2e-verification`: Manual E2E procedure SHALL include or prefer UI-based account creation when the UI flow is available, while keeping API steps as documented fallback where useful.

## Impact

- **Code:** Primarily `frontend/src/routes/` (`accounts.tsx`, `jobs.tsx`, `templates.tsx`, `settings.tsx`), new hooks under `frontend/src/hooks/`, optional components under `frontend/src/components/`; no new NestJS modules—reuse `frontend/src/services/api.ts` and existing REST contracts.
- **APIs:** Consumes existing `/api/accounts`, `/api/jobs`, `/api/templates`, `/api/settings` endpoints only.
- **Dependencies:** Aligns with plan: Zod, React Hook Form, shadcn (Dialog, Input, Select, Table, etc.), TanStack Query patterns already used elsewhere.
