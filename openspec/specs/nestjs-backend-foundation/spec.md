## ADDED Requirements

### Requirement: NestJS application bootstrap

The system SHALL expose a NestJS HTTP application under the `backend/` directory that listens on the port configured by `PORT` (default 3000).

#### Scenario: Server listens on configured port

- **WHEN** the operator runs the development start command for the backend
- **THEN** the process listens on `PORT` from the environment or 3000 if unset

### Requirement: Global API prefix

The system SHALL register all HTTP routes under the global prefix `api`.

#### Scenario: Routes are prefixed

- **WHEN** a client requests any application route (including future routes)
- **THEN** the path MUST begin with `/api` relative to the server origin

### Requirement: CORS for local dashboard

The system SHALL enable CORS for the Vite development origin `http://localhost:5173` with credentials support enabled.

#### Scenario: Browser calls from Vite dev server

- **WHEN** a browser page served from `http://localhost:5173` makes a cross-origin request to the API
- **THEN** the response SHALL include CORS headers allowing that origin and credentials as configured

### Requirement: Environment configuration

The system SHALL load configuration from environment variables using Nest `ConfigModule` registered globally.

#### Scenario: ConfigModule available in modules

- **WHEN** a feature module needs environment values
- **THEN** it SHALL access them without importing a separate config module in each feature (global config)

### Requirement: Documented environment template

The system SHALL provide `backend/.env.example` listing at minimum `NODE_ENV`, `PORT`, `DATABASE_URL`, and `REDIS_URL` with placeholder values suitable for local development.

#### Scenario: New developer onboarding

- **WHEN** a developer copies `.env.example` to `.env` and fills secrets
- **THEN** the backend SHALL have documented variables required for database and Redis connectivity
