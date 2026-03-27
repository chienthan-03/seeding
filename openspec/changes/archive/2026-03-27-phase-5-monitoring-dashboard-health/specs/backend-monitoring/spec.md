## ADDED Requirements

### Requirement: Dashboard statistics endpoint

The system SHALL expose `GET /api/dashboard/stats` that returns a JSON object with aggregate operational metrics derived from Prisma `Account`, `Job`, and `JobLog` data.

The response SHALL include at least:

- `activeAccounts`: count of accounts where `status` is `ACTIVE`
- `totalAccounts`: total number of accounts
- `runningJobs`: count of jobs where `status` is `RUNNING`
- `totalJobs`: total number of jobs
- `commentsToday`: count of `JobLog` rows for the **current local calendar day** (server timezone) where `success` is true
- `failedToday`: count of `JobLog` rows for that same day where `success` is false
- `successRate`: integer percentage of successful log rows among success and failure rows for that day; when both counts are zero, the value SHALL be `0` (not NaN)

#### Scenario: Stats success

- **WHEN** a client sends `GET /api/dashboard/stats` and the database is reachable
- **THEN** the server SHALL respond with **200** and a JSON body containing all required fields with non-negative integers for counts and `successRate` between 0 and 100 inclusive

#### Scenario: Today boundary

- **WHEN** job logs exist both before and after local midnight on the server
- **THEN** `commentsToday` and `failedToday` SHALL only include logs whose `timestamp` falls on the current local calendar day

### Requirement: Dashboard recent activity endpoint

The system SHALL expose `GET /api/dashboard/recent` that returns a JSON array of recent job log entries for dashboard display.

The system SHALL return at most **20** entries, ordered by `JobLog.timestamp` descending (most recent first).

Each element SHALL include at least: stable log `id`, `action`, `success`, `timestamp` (ISO-8601 or consistent serialized form), and denormalized account fields `username` and `platform` for the related job’s account.

#### Scenario: Recent activity success

- **WHEN** a client sends `GET /api/dashboard/recent` and related data exists
- **THEN** the server SHALL respond with **200** and an array of at most 20 items, each including the required fields, ordered by newest first

#### Scenario: Empty activity

- **WHEN** no job logs exist
- **THEN** the server SHALL respond with **200** and an empty array

### Requirement: Health check endpoint

The system SHALL expose `GET /api/health` for liveness and database readiness checks.

The handler SHALL execute a minimal database connectivity check via Prisma (for example `SELECT 1` or `prisma.$queryRaw` equivalent).

When the database check succeeds, the response SHALL indicate overall healthy status and that the database check passed, and SHALL include a `timestamp` in ISO-8601 format.

When the database check fails, the response SHALL indicate error status and that the database check failed, SHALL include a `timestamp`, and SHALL include an `error` field with a safe message for operators.

#### Scenario: Database healthy

- **WHEN** the database is reachable
- **THEN** the server SHALL respond with **200** and a JSON body indicating healthy status and successful database check

#### Scenario: Database unhealthy

- **WHEN** the database check throws or fails
- **THEN** the server SHALL respond with **503** (Service Unavailable) and a JSON body indicating unhealthy status and failed database check

### Requirement: Monitoring modules registration

The system SHALL register dashboard and health monitoring modules in the root NestJS application module so that the routes are active when the application starts.

#### Scenario: Application bootstrap

- **WHEN** the application starts
- **THEN** `DashboardModule` and the health module or `HealthModule` SHALL load without dependency injection errors and the monitoring routes SHALL be reachable under the configured global API prefix
