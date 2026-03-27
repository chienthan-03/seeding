## Why

BullMQ and domain APIs from Phase 2 can enqueue jobs, but no browser automation exists yet—so jobs cannot perform real Facebook commenting. Phase 3 ([implementation plan](docs/superpowers/plans/2026-03-27-facebook-tiktok-seeding-tool.md) Tasks 8–10, [design](docs/superpowers/specs/2026-03-27-facebook-tiktok-seeding-tool-design.md) §5) adds Playwright-based sessions with anti-detection, shared worker primitives, and a template-only Facebook worker wired into the Facebook queue processor.

## What Changes

- Add **BrowserModule** with **BrowserService** (Chromium/Playwright contexts: cookies, optional proxy, locale/timezone) and **AntiDetectService** (UA rotation, init scripts to reduce automation signals).
- Add **BaseWorker** abstract class with human-like helpers (delays, typing, scroll, mouse), captcha/ban heuristics, and **JobLog** persistence via Prisma.
- Add **FacebookWorker** (template-based comments only; **FACEBOOK_GROUP** path first), **WorkersModule**, and update **FacebookProcessor** to load account/job, run the worker, and update `Job` rows (TikTok processor remains stub).
- Optional: dev-only or internal endpoint to smoke-test browser launch (if included in tasks).

## Capabilities

### New Capabilities

- `backend-browser`: NestJS module and services for Playwright browser/context lifecycle, storage state from account cookies, proxy wiring, and anti-detection init scripts.
- `workers-base`: Abstract base worker with `WorkerResult`, timing/UX helpers, captcha/ban checks, and structured job logging.
- `facebook-worker`: Injectable Facebook worker implementing group flow with templates from Prisma; integrates with BrowserService and BaseWorker; **no AI comments** in this phase.

### Modified Capabilities

- `bullmq-queue`: Facebook queue processor behavior changes from stub completion to executing **FacebookWorker** and persisting job lifecycle (`RUNNING` → `COMPLETED` / `FAILED`) and result counts. TikTok processor remains non-automation stub until a later phase.

## Impact

- **Code:** New `backend/src/common/browser/`, `backend/src/workers/`; updates to `backend/src/queue/processors/facebook.processor.ts`, `queue.module.ts`, `app.module.ts` (imports).
- **Dependencies:** Playwright already assumed in stack; ensure Chromium install documented (`npx playwright install` if needed).
- **Runtime:** Higher CPU/memory when workers run; one browser per account pattern as in design.
- **Data:** Uses existing `Account`, `Job`, `JobLog`, `Template` models; no schema migration required for Phase 3 as specified in the plan.
