## ADDED Requirements

### Requirement: Jobs list query

The jobs route SHALL load jobs using TanStack Query with a stable query key (for example `jobs`) and SHALL call `GET /api/jobs` via `jobsApi.getAll` with loading and empty states.

#### Scenario: Loading state

- **WHEN** the jobs request is in flight
- **THEN** the UI SHALL show a loading indicator or skeleton until data resolves

#### Scenario: Empty list

- **WHEN** the API returns an empty array
- **THEN** the UI SHALL show an empty state message distinct from the loading state

### Requirement: Jobs table or list content

The jobs view SHALL display for each job at least: type, status, progress (or equivalent), target reference (URL or id as available), associated account summary or id, and created/updated timestamps where returned by the API.

#### Scenario: Row rendering

- **WHEN** one or more jobs exist
- **THEN** each row or card SHALL render the listed fields using shared `Job` type fields

### Requirement: Job lifecycle mutations

The jobs route SHALL expose Pause, Resume, and Cancel actions per row wired to `PATCH /api/jobs/:id/pause`, `PATCH /api/jobs/:id/resume`, and `DELETE /api/jobs/:id` (cancel) via TanStack Query mutations that invalidate the jobs query on success and show Sonner toasts on success and failure.

#### Scenario: Cache refresh after action

- **WHEN** a lifecycle mutation succeeds
- **THEN** the jobs list SHALL refetch or update so status reflects server state

### Requirement: Create job form

The jobs route SHALL provide a create flow (dialog or dedicated section) with a form mapped to `CreateJobDto`: required `accountId` (select populated from accounts list), required `type` (enum), optional `targetUrl`, optional `targetId`, optional `templateIds` (multi-select from templates list), optional `useAI` and `aiPrompt`, optional `scheduledFor` if exposed in UI, and required nested `config` with at least `delayMin`, `delayMax`, `maxComments` as appropriate to `JobConfigDto`. Submit SHALL call `POST /api/jobs` and invalidate jobs on success.

#### Scenario: Create success

- **WHEN** the operator submits valid job data
- **THEN** a success toast SHALL appear, the dialog SHALL close if applicable, and the new job SHALL appear in the list

### Requirement: useJobs hook

The system SHALL implement a `useJobs` hook (or equivalent) encapsulating jobs query and mutations used by the jobs route.

#### Scenario: Hook consumption

- **WHEN** the jobs page mounts
- **THEN** it SHALL obtain data and actions from the hook without duplicating query key strings across files

### Requirement: Remove placeholder copy

The jobs route SHALL NOT display "later phase" or equivalent placeholder-only messaging; it SHALL either show real data states or actionable empty states.

#### Scenario: No stub toast

- **WHEN** the operator visits the jobs page
- **THEN** placeholder-only toasts SHALL NOT be the sole interaction surface for job management
