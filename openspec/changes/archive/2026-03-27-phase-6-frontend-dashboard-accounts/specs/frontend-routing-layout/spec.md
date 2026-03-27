## ADDED Requirements

### Requirement: Root layout and navigation shell

The system SHALL provide a root route component that wraps all in-app pages in a shared layout including a persistent sidebar and a scrollable main content area for the active route’s outlet.

#### Scenario: Layout structure

- **WHEN** the operator views any in-app route under the root
- **THEN** the UI SHALL render a sidebar and a main region where child route content appears

### Requirement: Sidebar navigation links

The system SHALL render navigation links for Dashboard, Accounts, Jobs, Templates, and Settings, each targeting the corresponding path (`/dashboard`, `/accounts`, `/jobs`, `/templates`, `/settings`).

#### Scenario: Active route indication

- **WHEN** the operator navigates to a linked path
- **THEN** the UI SHALL indicate the active section (for example via distinct styling on the current link)

### Requirement: Default route redirect

The system SHALL configure the index route (`/`) to redirect operators to `/dashboard` without requiring a manual navigation step.

#### Scenario: Root visit

- **WHEN** the operator opens `/` in the application
- **THEN** the router SHALL navigate to `/dashboard`

### Requirement: Route module registration

The system SHALL register the TanStack Router instance with `RouterProvider` at the application root, using the generated route tree from the TanStack Router Vite plugin, and SHALL augment `@tanstack/react-router` module `Register` with the router instance type for type-safe links and navigation.

#### Scenario: Application bootstrap

- **WHEN** the frontend application starts
- **THEN** the router SHALL be created with the file-based route tree and SHALL render the matched route inside the root layout

### Requirement: Placeholder secondary routes

The system SHALL provide route components for `/jobs`, `/templates`, and `/settings` that render minimal placeholder content (title and short description) until dedicated implementation phases replace them.

#### Scenario: Placeholder visibility

- **WHEN** the operator navigates to `/jobs`, `/templates`, or `/settings`
- **THEN** the UI SHALL render identifiable placeholder content for that section without errors
