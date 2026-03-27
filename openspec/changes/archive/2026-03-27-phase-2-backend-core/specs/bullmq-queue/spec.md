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

### Requirement: Placeholder job processors

The system SHALL register workers/processors for the Facebook and TikTok queues that accept jobs and complete without implementing platform-specific automation.

#### Scenario: Processor handles job

- **WHEN** a job is processed by the Facebook or TikTok processor
- **THEN** the processor SHALL run without throwing and SHALL return a successful result suitable for marking the job complete (stub behavior until Phase 3)

### Requirement: Application integration

The system SHALL import the queue module into the root application module so queues and processors start with the HTTP application in development.

#### Scenario: Module wired

- **WHEN** the operator runs the backend in development with Redis available
- **THEN** the application SHALL start without BullMQ registration errors
