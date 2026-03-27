## Context

Phase 2 delivered Prisma-backed modules, BullMQ with Redis, and stub processors. The product plan’s Phase 3 (Tasks 8–10) requires Playwright-driven automation with anti-detection, a reusable worker layer, and Facebook **template-only** commenting for **FACEBOOK_GROUP** jobs. The authoritative UX and risk context remain in [2026-03-27-facebook-tiktok-seeding-tool-design.md](docs/superpowers/specs/2026-03-27-facebook-tiktok-seeding-tool-design.md); platform UIs change often—selectors are implementation details and may need hotfixes outside spec.

## Goals / Non-Goals

**Goals:**

- Provide **BrowserService** + **AntiDetectService** that create isolated **BrowserContext**s per run (or per documented pooling strategy) with account cookies, optional proxy, `vi-VN` / `Asia/Ho_Chi_Minh`, and injected anti-automation scripts.
- Provide **BaseWorker** with shared helpers (`randomDelay`, `humanLikeTyping`, scroll/mouse, `checkForCaptcha`, `checkForBan`, `logAction` → Prisma `JobLog`).
- Implement **FacebookWorker** that: opens context, verifies login, rejects captcha/ban states early, runs **FACEBOOK_GROUP** against `targetUrl` using templates referenced by job config, updates `commentedToday` / `lastCommentAt` / `lastUsedAt`, returns `WorkerResult`.
- Wire **FacebookProcessor** to: set job `RUNNING`, resolve account + proxy, call `FacebookWorker.run`, persist `COMPLETED` or `FAILED` with `errorMessage` and counts.

**Non-Goals:**

- TikTok automation, AI-generated comments, OpenRouter integration, Telegram alerts, cookie encryption, captcha solving, **FACEBOOK_VIRAL**, or jobs API (Phase 4).
- Production-grade fingerprint hardening beyond the listed init scripts and launch flags (future enhancement).

## Decisions

| Decision | Choice | Rationale | Alternatives considered |
|----------|--------|-----------|-------------------------|
| Browser reuse | One Chromium **Browser** per `accountId` in a map; **BrowserContext** per `run` (create → use → close context; close browser on `closeContext`) | Matches plan snippet; limits parallel jobs per account | New browser per job (heavy); single shared context (unsafe cookie bleed) |
| Anti-detect scope | Init script: `navigator.webdriver`, plugins, languages, permissions; launch: `--disable-blink-features=AutomationControlled`, headless | Aligns with design §5.3–5.4; incremental | playwright-extra stealth plugins (extra dependency) |
| Template rendering | Load templates by `templateIds` from job config; replace `{{var}}` from template `variables` JSON arrays | Matches plan Task 10 | Runtime-only string templates without DB (rejected—spec needs Prisma) |
| Job payload | Processor receives `jobId`, `accountId`, `config` (includes `type`, `templateIds`, `targetUrl`, delays, `maxComments`) | Matches plan Task 10 / processor snippet | Pass full Prisma Job row (heavier coupling) |
| Prisma `JobLog.result` | Pass JSON-serializable objects compatible with Prisma `Json` (not double-stringified) | Avoids invalid types in DB | Store string only (rejected—inconsistent with schema) |
| Failure handling | Worker throws on fatal states (not logged in, captcha, ban); per-post failures increment `failureCount` and log | Clear operator signal vs partial success | Silent skip without logs (rejected) |

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Facebook DOM/selectors break | Keep selectors in worker; document that UI changes need code updates; log `JobLog` with errors |
| Anti-detect is not undetectable | Rate limits, delays, and monitoring; document ToS/legal risk in product spec |
| Memory with many browsers | Close contexts in `finally`; document max concurrent jobs for ops |
| Stub TikTok vs real Facebook | Spec explicitly requires TikTok processor remains stub |

## Migration Plan

1. Deploy backend with new modules; run `playwright install` in CI/CD or Dockerfile if not already present.
2. No DB migration if schema unchanged.
3. Rollback: revert processor to stub and remove worker providers (restore Phase 2 behavior).

## Open Questions

- Whether to add a **dedicated** `GET /api/.../browser-health` smoke route vs dev-only script (defer to implementation; optional in tasks).
- Exact **headless** vs **headed** flag from env (`BROWSER_HEADLESS`) for debugging—recommended but not blocking Phase 3 spec.
