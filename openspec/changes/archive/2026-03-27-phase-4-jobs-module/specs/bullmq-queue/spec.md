## ADDED Requirements

### Requirement: Stable logical id when enqueueing

The system SHALL pass a BullMQ `jobId` option on `Queue.add` equal to the Prisma `Job.id` whenever the application enqueues work for that persisted job, for both Facebook and TikTok queues.

#### Scenario: Facebook enqueue carries custom job id

- **WHEN** application code enqueues a Facebook queue job for a persisted Prisma job
- **THEN** the BullMQ job SHALL be created with `jobId` set to that Prisma job’s primary key

#### Scenario: TikTok enqueue carries custom job id

- **WHEN** application code enqueues a TikTok queue job for a persisted Prisma job
- **THEN** the BullMQ job SHALL be created with `jobId` set to that Prisma job’s primary key

### Requirement: Queue service helpers for lifecycle

The queue service SHALL expose methods to remove a job by logical id from the `facebook` or `tiktok` queue, and SHALL support re-enqueue using the same `jobId` and payload contract as used on create, so the jobs module can implement pause (remove waiting work), cancel (remove), and resume (re-add).

#### Scenario: Remove job by logical id

- **WHEN** application code requests removal of a job by logical id on a given platform queue
- **THEN** the service SHALL resolve the BullMQ job via `getJob(logicalId)` on the correct queue and SHALL remove it when present

#### Scenario: Enqueue preserves existing retry defaults

- **WHEN** jobs are added with a custom `jobId`
- **THEN** existing documented retry, backoff, and retention options for add operations SHALL remain in effect unless explicitly revised in a future change
