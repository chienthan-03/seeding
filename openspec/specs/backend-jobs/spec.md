## ADDED Requirements

### Requirement: Jobs REST API surface

The system SHALL expose HTTP endpoints under `/api/jobs` for creating and reading `Job` records and for lifecycle actions, using NestJS controllers consistent with other backend modules.

#### Scenario: Create job

- **WHEN** a client sends `POST /api/jobs` with a body that includes `accountId`, `type` (one of `FACEBOOK_GROUP`, `FACEBOOK_VIRAL`, `TIKTOK_HASHTAG`, `TIKTOK_VIRAL`), and `config` (JSON object), and optional `targetUrl`, `targetId`, `useAI`, `templateIds`, `aiPrompt`, and `scheduledFor`
- **THEN** the server SHALL validate the account exists and `Account.status` is `ACTIVE`, SHALL persist a `Job` with `templateIds` defaulting to an empty array when omitted, `useAI` defaulting false, `scheduledFor` defaulting to an appropriate value when omitted (e.g. immediate scheduling), SHALL enqueue a BullMQ job on the queue matching the account platform (`facebook` or `tiktok`) with payload including Prisma `jobId` and `accountId`, and SHALL return the created job record

#### Scenario: List jobs

- **WHEN** a client sends `GET /api/jobs` with optional query parameters for filtering (including at minimum `status` and `accountId` when provided)
- **THEN** the server SHALL return jobs ordered by `createdAt` descending and SHALL include each job’s related account summary (`username`, `platform`)

#### Scenario: Get job detail

- **WHEN** a client sends `GET /api/jobs/:id` with a valid id
- **THEN** the server SHALL return the job with related `account` and the most recent job logs (bounded list, e.g. last 50 ordered by timestamp descending)

#### Scenario: Pause job

- **WHEN** a client sends `PATCH /api/jobs/:id/pause` for an existing job
- **THEN** the server SHALL update the job `status` to `PAUSED` and SHALL remove or stop the associated queued BullMQ job when it is still eligible for removal (waiting/delayed), using the shared logical job id

#### Scenario: Resume job

- **WHEN** a client sends `PATCH /api/jobs/:id/resume` for a job in `PAUSED` state
- **THEN** the server SHALL transition the job to a queued-eligible state (e.g. `PENDING`), SHALL re-enqueue work on the correct platform queue with the same logical id and payload contract as create, and SHALL return the updated job

#### Scenario: Cancel job

- **WHEN** a client sends `DELETE /api/jobs/:id`
- **THEN** the server SHALL set the job `status` to `CANCELLED` and SHALL remove the BullMQ job when present and removable, and SHALL NOT imply physical deletion of the Prisma row unless separately specified

### Requirement: Input validation for job creation

The system SHALL validate `CreateJobDto` fields using `class-validator` (and `class-transformer` for nested types where needed) so invalid enums, missing required fields, or malformed `config` are rejected before persistence.

#### Scenario: Reject invalid body

- **WHEN** `POST /api/jobs` is called with missing `accountId`, `type`, or `config`, or invalid enum values
- **THEN** the server SHALL respond with a client error response appropriate to validation failure

### Requirement: Error mapping for jobs

The system SHALL return **404** when a job or account referenced by id does not exist for operations that require it, and SHALL return **400** when a lifecycle action is invalid for the current job status (for example resuming a job that is not paused).

#### Scenario: Not found

- **WHEN** `GET /api/jobs/:id` or a lifecycle route references a non-existent id
- **THEN** the server SHALL respond with **404**

#### Scenario: Invalid transition

- **WHEN** `PATCH /api/jobs/:id/resume` is called for a job that is not `PAUSED`
- **THEN** the server SHALL respond with **400**

### Requirement: Application module wiring

The system SHALL register `JobsModule` in the root application module. The queue layer SHALL be registered so `QueueService` is available for injection into `JobsService` (for example via a globally registered queue module).

#### Scenario: Module wired

- **WHEN** the application starts
- **THEN** `JobsModule` SHALL load without dependency injection errors for `JobsService` and queue integration
