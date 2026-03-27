## 1. Browser service and anti-detection (Task 8)

- [x] 1.1 Add `AntiDetectService` with user-agent rotation and `injectAntiDetectScripts` for Playwright `BrowserContext` (webdriver, plugins, languages, permissions).
- [x] 1.2 Add `BrowserService` using Chromium launch args (`--no-sandbox`, `--disable-setuid-sandbox`, `--disable-blink-features=AutomationControlled`), per-account browser map, `createContext(account)` with storage state from cookies, proxy, locale `vi-VN`, timezone `Asia/Ho_Chi_Minh`, viewport 1920×1080, and anti-detect injection.
- [x] 1.3 Add `BrowserModule` exporting `BrowserService`; import `BrowserModule` in `AppModule` (and any consumer modules).
- [x] 1.4 Document or script Playwright browser install (`npx playwright install chromium`) in backend README or `.env.example` if not already present.

## 2. Base worker (Task 9)

- [x] 2.1 Create `src/workers/base.worker.ts` with `WorkerResult`, abstract `run(account, config)`, and protected helpers: `randomDelay`, `humanLikeTyping`, `humanLikeScroll`, `randomMouseMovement`, `checkForCaptcha`, `checkForBan`.
- [x] 2.2 Implement `logAction` using `PrismaService.jobLog.create` with fields aligned to Prisma schema (`result` as JSON object, not double-encoded).
- [x] 2.3 Ensure `BaseWorker` receives `BrowserService` and `PrismaService` via constructor (subclasses use `protected`).

## 3. Facebook worker and queue integration (Task 10)

- [x] 3.1 Implement `FacebookWorker` extending `BaseWorker`: login check, captcha/ban early exit, `FACEBOOK_GROUP` path with `targetUrl`, template loading by `templateIds`, `{{var}}` substitution, `postComment` flow, per-post delays and optional scroll/mouse, account counter updates.
- [x] 3.2 Add `WorkersModule` importing `BrowserModule` (and Prisma is global), registering and exporting `FacebookWorker`.
- [x] 3.3 Import `WorkersModule` into `QueueModule`; inject `FacebookWorker` and `PrismaService` into `FacebookProcessor`; replace stub with job lifecycle updates and `facebookWorker.run`.
- [x] 3.4 Keep `TikTokProcessor` as stub consistent with `bullmq-queue` delta spec.

## 4. Verification

- [x] 4.1 Manual or scripted smoke: enqueue a Facebook job (or call worker in isolation) with valid cookies and templates; confirm job status transitions and `JobLog` rows.
- [x] 4.2 Run backend `start:dev` with Redis and confirm no DI or BullMQ registration errors.
