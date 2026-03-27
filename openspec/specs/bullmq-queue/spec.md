## ADDED Requirements

### Requirement: Redis connection for BullMQ

The system SHALL configure BullMQ using Redis connection settings derived from the application environment (for example `REDIS_URL` or host and port variables documented for the backend).

#### Scenario: Configurable Redis

- **WHEN** the NestJS application starts with valid Redis configuration
- **THEN** BullMQ SHALL be able to connect to Redis for queue operations

### Requirement: Named job queues

The system SHALL register at least two BullMQ queues named `facebook` and `tiktok`.

#### Scenario: Queues registered

- **WHEN** the application starts successfully
- **THEN** both queues SHALL be available for enqueueing jobs

### Requirement: Queue service for enqueueing

The system SHALL provide an injectable service that can add jobs to the Facebook and TikTok queues with retry and backoff settings appropriate for later worker processing.

#### Scenario: Add Facebook job

- **WHEN** application code invokes the queue service to add a Facebook job with a payload
- **THEN** the job SHALL be enqueued on the `facebook` queue with documented retry behavior

#### Scenario: Add TikTok job

- **WHEN** application code invokes the queue service to add a TikTok job with a payload
- **THEN** the job SHALL be enqueued on the `tiktok` queue with documented retry behavior

### Requirement: Facebook queue processor integrates worker

The system SHALL register a Facebook queue processor that marks the Prisma job as `RUNNING` with a started timestamp, loads the account (including optional proxy relation) by job payload, invokes the injectable Facebook worker with account and configuration derived from the job, and updates the job to `COMPLETED` with completion time, progress, success count, and failure count when the worker finishes without fatal error; if the worker throws or aborts fatally, the processor SHALL update the job to `FAILED` with a stored error message.

#### Scenario: Successful worker run

- **WHEN** the Facebook worker returns a result with success and failure counts
- **THEN** the job SHALL be stored as `COMPLETED` with those counts and `completedAt` set

#### Scenario: Worker failure

- **WHEN** the Facebook worker throws an error during processing
- **THEN** the job SHALL be stored as `FAILED` with `errorMessage` populated and the error SHALL propagate for BullMQ retry semantics as configured

### Requirement: TikTok queue processor remains non-automation stub

The system SHALL register a TikTok queue processor that accepts jobs and completes without implementing TikTok-specific browser automation.

#### Scenario: TikTok job completes without platform automation

- **WHEN** a job is processed on the TikTok queue
- **THEN** the processor SHALL not execute TikTok browser automation flows defined elsewhere in this change

### Requirement: Application integration

The system SHALL import the queue module into the root application module so queues and processors start with the HTTP application in development.

#### Scenario: Module wired

- **WHEN** the operator runs the backend in development with Redis available
- **THEN** the application SHALL start without BullMQ registration errors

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
