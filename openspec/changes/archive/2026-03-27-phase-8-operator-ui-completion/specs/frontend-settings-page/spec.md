## ADDED Requirements

### Requirement: Settings list query

The settings route SHALL load settings using TanStack Query with a stable query key (for example `settings`) and SHALL call `GET /api/settings` via `settingsApi.getAll` with loading and empty states.

#### Scenario: Loading state

- **WHEN** the settings request is in flight
- **THEN** the UI SHALL show a loading indicator until data resolves

### Requirement: Settings rows

The settings view SHALL render each setting with key, optional description if returned by the API, and value editing affordance. Sensitive values (for example API keys) SHALL default to masked display with an optional reveal toggle per row or field.

#### Scenario: Sensitive masking

- **WHEN** a setting is classified as sensitive by key naming or product convention
- **THEN** the value SHALL not be shown in plain text until the operator explicitly reveals it

### Requirement: Settings save

The settings route SHALL persist changes using `PUT /api/settings/:key` with body matching `UpsertSettingDto` (`value`, optional `description`). Each save SHALL show success or error toasts and refetch or update cache on success.

#### Scenario: Save success

- **WHEN** the operator saves a valid value
- **THEN** a success toast SHALL appear and the displayed value SHALL match server state on refresh

### Requirement: useSettings hook

The system SHALL implement a `useSettings` hook encapsulating settings query and upsert mutations used by the settings route.

#### Scenario: Hook consumption

- **WHEN** the settings page mounts
- **THEN** it SHALL obtain data and actions from the hook

### Requirement: Remove placeholder copy

The settings route SHALL NOT display placeholder-only text as the sole management surface; operators SHALL be able to view and edit settings from the UI.

#### Scenario: Actionable UI

- **WHEN** the operator visits the settings page
- **THEN** they SHALL see listed keys and be able to edit values without using curl alone
