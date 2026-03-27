## ADDED Requirements

### Requirement: Axios HTTP client configuration

The system SHALL provide a shared Axios instance configured with `baseURL` from `import.meta.env.VITE_API_URL` defaulting to `http://localhost:3000/api` when unset, and with a request timeout of 30000 milliseconds.

#### Scenario: API base URL

- **WHEN** the frontend issues an HTTP request through the shared client
- **THEN** the request URL SHALL be resolved against the configured API base URL including the Nest global `/api` prefix in local development

### Requirement: Request and response interceptors

The system SHALL attach a request interceptor that records the HTTP method and URL for debugging, and a response interceptor that logs API errors using the rejection payload or message without swallowing errors (callers SHALL still receive a rejected promise on failure).

#### Scenario: Failed request surfaces to caller

- **WHEN** the server responds with an error status or the network fails
- **THEN** the promise SHALL reject and downstream error handling (for example React Query or toasts) SHALL be able to run

### Requirement: Namespaced API modules

The system SHALL export dedicated objects `accountsApi`, `jobsApi`, `templatesApi`, `proxiesApi`, `settingsApi`, and `dashboardApi` that expose methods corresponding to the Nest REST surface: list/get/create/update/delete/pause/resume/cancel as applicable per resource, and `dashboardApi.getStats` / `dashboardApi.getRecent` for monitoring endpoints.

#### Scenario: Dashboard client methods

- **WHEN** code calls `dashboardApi.getStats()` or `dashboardApi.getRecent()`
- **THEN** the client SHALL issue `GET` requests to `/dashboard/stats` and `/dashboard/recent` relative to the API base URL

### Requirement: Shared TypeScript domain types

The system SHALL define shared types (for example `Platform`, `AccountStatus`, `JobStatus`, `JobType`, and interfaces for `Account`, `Proxy`, `Job`, `Template`, `DashboardStats`) in a central module under `frontend/src/types` for use by routes and hooks.

#### Scenario: Type reuse

- **WHEN** a component consumes account list data
- **THEN** it SHALL be able to reference the shared `Account` interface (or compatible narrowing) for compile-time checking
