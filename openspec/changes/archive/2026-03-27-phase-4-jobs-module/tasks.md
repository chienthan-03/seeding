## 1. Queue service: logical id and helpers

- [x] 1.1 Extend `QueueService` so `addFacebookJob` and `addTikTokJob` accept BullMQ add options (at minimum `jobId` matching Prisma `Job.id`) while preserving existing retry/backoff/removeOnComplete/removeOnFail defaults
- [x] 1.2 Add a `removeJob(platform: 'facebook' | 'tiktok', logicalJobId: string)` (or equivalent) that calls `getJob` on the correct queue and `remove()` when the job exists
- [x] 1.3 Export any new types or method signatures needed by `JobsModule` via `QueueModule`

## 2. Jobs module: DTOs and validation

- [x] 2.1 Create `backend/src/modules/jobs/dto/create-job.dto.ts` with `class-validator` / `class-transformer` for `accountId`, `JobType`, optional fields, and nested `config` object per design
- [x] 2.2 Add `backend/src/modules/jobs/dto/job-query.dto.ts` (optional) for `GET /api/jobs` query params (`status`, `accountId`) with validation

## 3. Jobs service and controller

- [x] 3.1 Implement `JobsService.create`: validate ACTIVE account, create Prisma `Job`, enqueue with `{ jobId, accountId, config }` including job `type` in config as needed by processors, pass `jobId` option to queue add
- [x] 3.2 Implement `findAll` with Prisma filters from query and `include: { account: { select: { username, platform } } }`, `orderBy: { createdAt: 'desc' }`
- [x] 3.3 Implement `findOne` with `account` and `logs` (ordered, limited)
- [x] 3.4 Implement `pause`, `resume`, `cancel` per design (DB updates + `removeJob` / re-enqueue); map domain errors to 400/404 using NestJS exceptions
- [x] 3.5 Implement `JobsController` routes: `POST /`, `GET /`, `GET /:id`, `PATCH /:id/pause`, `PATCH /:id/resume`, `DELETE /:id`

## 4. Wiring and verification

- [x] 4.1 Create `jobs.module.ts` importing `QueueModule`; register `JobsModule` in `app.module.ts`
- [x] 4.2 Manual verification: `POST /api/jobs` creates a row and enqueues (Redis/Bull); `GET` list/detail; pause/resume/cancel behave per design; run backend tests or `curl` flows from implementation plan Task 11 where applicable

## 5. Optional hardening (if time)

- [x] 5.1 Update TikTok processor to align Prisma job status with stub completion (minimal `COMPLETED`/`FAILED` updates) so TikTok jobs do not stall in `RUNNING` indefinitely
