## Context

The monorepo already exposes REST APIs and a typed Axios client (`frontend/src/services/api.ts`) for accounts, jobs, templates, and settings. Phase 6–7 added TanStack Router routes and placeholder copy for Jobs, Templates, and Settings; Accounts has list/pause/delete but “Add Account” only shows a toast. The master plan (`docs/superpowers/plans/2026-03-27-facebook-tiktok-seeding-tool.md`) Tasks 20–24 and design §11.4 define Phase 8 scope: complete operator UI so README workflows are browser-first.

**Constraints:** `VITE_API_URL` targets `/api` (often proxied in dev); reuse existing DTO field names from backend validation; keep accessibility patterns consistent with Phase 6 (focus management in dialogs, labels, keyboard).

## Goals / Non-Goals

**Goals:**

- Ship working create-account, jobs, templates, and settings screens with loading/empty/error states and Sonner toasts.
- Encapsulate server state in dedicated hooks (`useJobs`, `useTemplates`, `useSettings`) mirroring `useAccounts`.
- Keep forms aligned with backend DTOs to avoid drift.

**Non-Goals:**

- New backend modules or schema changes.
- Proxies management UI, scheduling/calendar UI, or platform-specific multi-step wizards beyond current DTOs.

## Decisions

1. **Hooks per domain** — One hook module per area (`useJobs`, `useTemplates`, `useSettings`) with TanStack Query keys colocated, matching `useAccounts`. *Alternative:* a single `useOperatorData` hook was rejected to avoid a god hook and keep files small.

2. **Forms: React Hook Form + Zod** — Same stack as recommended in the implementation plan for Accounts; consistent validation messages and JSON parsing for `cookies` / nested `config` fields. *Alternative:* uncontrolled native forms only—rejected for error UX.

3. **Jobs create UI** — Multi-select for `templateIds` from `templatesApi.getAll()`, account dropdown from `accountsApi.getAll()`, nested `config` fields (`delayMin`, `delayMax`, `maxComments`) as explicit inputs. Optional `useAI` / `aiPrompt` only if types and API already expose them in `CreateJobDto`; otherwise omit or hide behind a single optional section to avoid dead fields.

4. **Settings sensitivity** — Mask values by default for keys matching a simple convention (e.g. substring `KEY`, `SECRET`, `TOKEN`) or a fixed list from backend metadata if present; provide “show value” toggle per row.

5. **Documentation** — Update root README Usage in the same change series as UI so operators see one coherent story; patch design §11.4 in the final doc-alignment task to match shipped behavior.

## Risks / Trade-offs

- **[Risk] DTO drift** — Frontend form fields miss a new backend property → operators cannot set it until a follow-up. **Mitigation:** TypeScript types in `frontend/src/types` updated alongside forms; compare with Nest DTOs when touching each route.

- **[Risk] Large template/job lists** — Unbounded tables may feel slow on weak machines. **Mitigation:** Accept simple lists for Phase 8; pagination is a future enhancement.

- **[Risk] E2E ambiguity** — Mixed UI/API steps confuse testers. **Mitigation:** `e2e-verification` spec delta states UI-first with API fallback documented.

## Migration Plan

- **Deploy:** Standard frontend deploy; no database migration. Ensure `VITE_API_URL` is set in each environment.
- **Rollback:** Revert frontend commit; backend unchanged. Operators temporarily use API/Swagger again.

## Open Questions

- Whether `CreateJobDto` in the running backend exposes `useAI` / `aiPrompt` in a way the UI should surface—confirm against `backend` DTO before building those inputs.
- Exact shape of settings rows from `GET /api/settings` (description field presence)—implement defensively with optional columns.
