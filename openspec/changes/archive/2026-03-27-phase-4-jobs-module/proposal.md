## Why

Background comment jobs are persisted in PostgreSQL and executed via BullMQ workers, but there is no HTTP API to create jobs, list them, inspect logs, or coordinate lifecycle actions with the queue. Phase 4 (implementation plan Task 11) closes that gap so operators can drive jobs from the dashboard and CLI without touching the database or Redis manually.

## What Changes

- Add a NestJS **Jobs** module with REST endpoints for creating jobs and reading job data (list, detail with recent logs).
- On successful job creation for an **ACTIVE** account, enqueue work on the correct BullMQ queue (`facebook` or `tiktok`) with a payload aligned with existing processors (Prisma `jobId`, `accountId`, `config` including job type).
- Support job lifecycle actions: **pause**, **resume**, and **cancel**, updating Prisma `JobStatus` and interacting with BullMQ so queue state stays consistent where applicable.
- Extend the queue layer so enqueue and control operations use a **stable correlation** between Prisma job id and BullMQ job id (custom `jobId` on add), enabling pause/resume/remove by id.
- **BREAKING**: None for public HTTP contracts (new surface area only). Internal queue contract gains explicit `jobId` option on add.

## Capabilities

### New Capabilities

- `backend-jobs`: REST API for job CRUD-oriented operations (create, list, get by id, pause, resume, cancel), validation against Prisma `Job` / `Account` rules, and orchestration with `QueueService` and processors.

### Modified Capabilities

- `bullmq-queue`: Requirements SHALL be extended so enqueue supports a custom BullMQ `jobId` equal to the Prisma job id, and the queue service exposes operations to pause, resume, and remove jobs by that id on the appropriate platform queue—without changing the existing “add Facebook/TikTok job” and processor behaviors except where this coordination is required.

## Impact

- **Code**: New `backend/src/modules/jobs/` (module, controller, service, DTOs); `app.module.ts` imports `JobsModule`; `QueueModule` / `queue.service.ts` updated for custom job ids and control helpers.
- **Dependencies**: `JobsModule` imports `QueueModule` (and uses `PrismaService` via existing global Prisma module).
- **Systems**: Redis/BullMQ job keys include custom ids; PostgreSQL remains source of truth for status and history.
- **Specs**: New `specs/backend-jobs/spec.md`; delta additions under change for `bullmq-queue` per OpenSpec layout.
