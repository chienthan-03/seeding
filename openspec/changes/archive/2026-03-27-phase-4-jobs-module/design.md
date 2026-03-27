## Context

The Prisma `Job` model and BullMQ processors (Facebook worker integrated, TikTok stub) already exist. Operators still need a first-class HTTP API to create jobs, inspect status and logs, and drive pause/resume/cancel. The implementation plan (Task 11) and product design doc define REST shapes under `/api/jobs` and dependency on `QueueService`.

## Goals / Non-Goals

**Goals:**

- Implement `JobsModule` (controller, service, DTOs with `class-validator` / `class-transformer` aligned with existing modules).
- On **create**, validate `accountId` exists and `Account.status === ACTIVE`; persist a `Job` with `config` as JSON; enqueue to `facebook` or `tiktok` queue with payload `{ jobId, accountId, config }` where `jobId` is the Prisma id.
- Use a **single logical id**: BullMQ `jobId` option equals Prisma `Job.id` so `Queue.getJob(prismaJobId)` works for removal and idempotent re-enqueue.
- Implement **list** (with optional Prisma-friendly filters such as `status`, `accountId`), **get by id** (include `account` summary and recent `logs`), **pause**, **resume**, **cancel** with clear mapping to DB status and queue side effects for jobs not yet running.
- Register `JobsModule` in `AppModule` and export `QueueModule` to `JobsModule` as needed.

**Non-Goals:**

- Frontend routes or React hooks (Phase 6).
- Changing Facebook worker semantics beyond what processors already do (unless a minimal guard is required—see Risks).
- TikTok browser automation; stub processor may remain non-automation but enqueue SHOULD still occur for parity when account platform is TIKTOK.

## Decisions

1. **BullMQ `jobId` = Prisma `Job.id`**  
   **Rationale:** Pause/resume/cancel and observability need one id across HTTP, DB, and Redis. Alternatives: store `bullJobId` on `Job` (extra column and sync complexity)—rejected for MVP.

2. **Enqueue options on `addFacebookJob` / `addTikTokJob`**  
   Extend both methods to accept an optional third argument or an options bag including `{ jobId: string }` (and keep existing retry/backoff defaults).  
   **Rationale:** Centralizes queue policy; avoids duplicating options in `JobsService`.

3. **Pause / resume / cancel behavior**  
   - **Cancel:** Set Prisma `CANCELLED`; call queue helper to **remove** the Bull job if it still exists (waiting/delayed).  
   - **Pause:** Set Prisma `PAUSED`; **remove** waiting/delayed Bull job so workers do not pick it up.  
   - **Resume:** Validate job is `PAUSED`; set status back to `PENDING` (or `RUNNING` only after worker starts—prefer `PENDING` then processor sets `RUNNING`); **re-enqueue** with the same payload and `jobId` as create.  
   **Rationale:** BullMQ does not offer a portable “pause this one job” API across all states; remove + re-enqueue with stable `jobId` is predictable. Alternatives: queue-wide pause—rejected (too coarse).

4. **Platform routing**  
   `Account.platform === FACEBOOK` → `facebook` queue; `TIKTOK` → `tiktok` queue. Both paths enqueue on create when account is ACTIVE.

5. **Validation and errors**  
   Use NestJS validation pipe patterns consistent with accounts/templates. Return **404** for missing job/account where appropriate; **400** for invalid transitions (e.g. resume non-paused job).

6. **DTO shape**  
   Align with plan: `CreateJobDto` includes `accountId`, `type`, optional `targetUrl`, `targetId`, `useAI`, `templateIds`, `aiPrompt`, `scheduledFor`, `config` (nested object). Map `templateIds` to Prisma `String[]`; `config` to Prisma `Json`.

## Risks / Trade-offs

- **[Risk] Race:** User pauses while processor already set job to `RUNNING`.  
  **Mitigation:** Pause still updates DB to `PAUSED`; worker may run until finish—document; optional follow-up is cooperative cancellation in the worker.

- **[Risk] TikTok stub does not update Prisma job rows.**  
  **Mitigation:** Jobs API still creates and enqueues; status may stay `RUNNING` until a later processor change—call out in tasks as optional hardening.

- **[Risk] Re-enqueue on resume duplicates if old Bull job not removed.**  
  **Mitigation:** Pause path removes waiting job; resume assumes clean queue or uses `jobId` overwrite per BullMQ semantics (document in implementation).

## Migration Plan

- Deploy backend only; no DB migration if `Job` model unchanged.
- Rollback: remove `JobsModule` import and new routes; queue continues to accept programmatic enqueue.

## Open Questions

- Whether `DELETE /api/jobs/:id` should hard-delete Prisma rows or only cancel—**decision:** match design doc and plan: cancel semantics (status `CANCELLED`), not physical delete unless product asks later.
