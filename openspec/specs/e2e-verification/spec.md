# e2e-verification Specification

## Purpose

Define a manual end-to-end verification procedure for stack health, API flows, and UI checks before release.
## Requirements
### Requirement: Service health checks

The E2E verification procedure SHALL require confirming Docker services are up, the backend health endpoint responds successfully, and the frontend dev server responds over HTTP before deeper tests.

#### Scenario: Stack readiness

- **WHEN** the operator runs the documented curl or browser checks for Postgres/Redis containers, `/api/health` (or project-equivalent), and the frontend origin
- **THEN** each check SHALL pass or the operator SHALL record the failure before continuing

### Requirement: Account creation via API

The procedure SHALL include creating an account **either** using the Accounts UI create dialog with fields matching the current create-account contract (`POST /api/accounts` payload), **or** using `POST /api/accounts` directly with JSON matching that contract. When the UI create flow is implemented (Phase 8 complete), the procedure SHALL prefer the UI path unless debugging API-only issues.

#### Scenario: Account persisted

- **WHEN** the create succeeds via UI or API
- **THEN** the response or subsequent list SHALL include an `id` usable in subsequent job creation steps

### Requirement: Accounts UI verification

The procedure SHALL require opening the frontend accounts route in a browser and confirming the created account appears in the list with expected fields visible.

#### Scenario: UI reflects API

- **WHEN** the accounts page loads after creation
- **THEN** the test account row SHALL be visible to the operator

### Requirement: Job creation via API

The procedure SHALL include creating a job with `POST /api/jobs` using the created `accountId`, a valid `type` (for example `FACEBOOK_GROUP`), `targetUrl`, `templateIds` from seeded or existing templates, and a `config` object with delay/attempt limits appropriate for testing.

#### Scenario: Job accepted

- **WHEN** the POST succeeds
- **THEN** the response SHALL return a job record with an identifier and initial status consistent with the jobs API

### Requirement: Observability checks

The procedure SHALL instruct the operator to observe dashboard stats, job status transitions (for example PENDING to RUNNING to terminal state), and recent activity or logs as implemented, and to note whether behavior matches expectations.

#### Scenario: Traceable execution

- **WHEN** the job runs or fails in the test environment
- **THEN** the operator SHALL be able to see status or log signals in the UI or API responses sufficient to judge integration health

### Requirement: Defect documentation

The procedure SHALL include a step to record any defects, flaky steps, or environment gaps discovered during the pass (for example in the change notes, issue tracker, or plan checkbox comments).

#### Scenario: Findings captured

- **WHEN** a step fails or behaves unexpectedly
- **THEN** the finding SHALL be written down before the change is marked complete

