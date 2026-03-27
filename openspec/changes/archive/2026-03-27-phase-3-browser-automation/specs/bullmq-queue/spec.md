## REMOVED Requirements

### Requirement: Placeholder job processors

The system SHALL register workers/processors for the Facebook and TikTok queues that accept jobs and complete without implementing platform-specific automation.

#### Scenario: Processor handles job

- **WHEN** a job is processed by the Facebook or TikTok processor
- **THEN** the processor SHALL run without throwing and SHALL return a successful result suitable for marking the job complete (stub behavior until Phase 3)

**Reason:** Phase 3 introduces real Facebook automation via `FacebookWorker`; the prior single “stub both queues” requirement no longer matches behavior.

**Migration:** Callers enqueue jobs the same way; Facebook jobs now perform real work. TikTok remains stub until a future change replaces the TikTok processor.

## ADDED Requirements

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
