## ADDED Requirements

### Requirement: Vite React TypeScript application

The system SHALL provide a `frontend/` application created with Vite using the React + TypeScript template, runnable via the dev script on port 5173.

#### Scenario: Dev server starts

- **WHEN** the operator runs the frontend development command
- **THEN** the dev server SHALL listen on port 5173

### Requirement: TanStack Router integration

The system SHALL configure the TanStack Router Vite plugin for file-based or generated routes and include `@tanstack/react-router` as a dependency.

#### Scenario: Router plugin present in build

- **WHEN** the frontend project builds
- **THEN** the Vite configuration SHALL include the TanStack Router plugin

### Requirement: Path alias

The system SHALL resolve the alias `@` to the `frontend/src` directory in Vite (and TypeScript paths as required for editor correctness).

#### Scenario: Imports use `@/` prefix

- **WHEN** source files import modules using `@/...`
- **THEN** the bundler SHALL resolve them to `src/...`

### Requirement: Styling stack

The system SHALL integrate TailwindCSS with PostCSS and initialize shadcn/ui with Slate base color and CSS variables enabled per project conventions.

#### Scenario: Tailwind classes apply

- **WHEN** a component uses Tailwind utility classes
- **THEN** styles SHALL render correctly in dev and production builds

### Requirement: API base URL

The system SHALL define `VITE_API_URL` defaulting to `http://localhost:3000/api` for client-side calls to the Nest backend.

#### Scenario: Frontend targets backend API

- **WHEN** a future API client reads `VITE_API_URL`
- **THEN** it SHALL resolve to the Nest global API prefix in local development

### Requirement: Core runtime dependencies

The system SHALL install dependencies per plan: `axios`, `@tanstack/react-query`, `zustand`, `react-hook-form`, `zod`, `@hookform/resolvers`, and `sonner` (and dev dependency `@tanstack/router-vite-plugin`).

#### Scenario: Package manifest is complete

- **WHEN** a developer runs install in `frontend/`
- **THEN** the listed dependencies SHALL be present in `package.json`
