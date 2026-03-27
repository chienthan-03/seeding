## ADDED Requirements

### Requirement: Templates list query

The templates route SHALL load templates using TanStack Query with a stable query key (for example `templates`) and SHALL call `GET /api/templates` via `templatesApi.getAll` with loading and empty states.

#### Scenario: Loading state

- **WHEN** the templates request is in flight
- **THEN** the UI SHALL show a loading indicator or skeleton until data resolves

### Requirement: Templates table or list content

The templates view SHALL display for each template at least: name, platform (if applicable), active flag, use count or equivalent metric if returned, and a short content preview.

#### Scenario: Row rendering

- **WHEN** templates exist
- **THEN** each row SHALL render the listed fields

### Requirement: Template create and edit

The templates route SHALL provide create and edit flows (dialogs or inline forms) with fields aligned to `CreateTemplateDto` / `UpdateTemplateDto`: `name`, `content`, optional `variables` (JSON with parse errors surfaced), `isActive`, optional `platform` as required by backend validation. Save SHALL call `POST /api/templates` or `PATCH /api/templates/:id` and invalidate the templates query on success.

#### Scenario: Create success

- **WHEN** the operator creates a valid template
- **THEN** the list SHALL refresh and a success toast SHALL appear

#### Scenario: Edit success

- **WHEN** the operator saves edits to an existing template
- **THEN** the row SHALL reflect updated data

### Requirement: Template delete

The templates route SHALL allow deleting a template with a confirmation step before calling `DELETE /api/templates/:id`, with success/error toasts and query invalidation.

#### Scenario: Delete confirmed

- **WHEN** the operator confirms deletion
- **THEN** the template SHALL disappear from the list on success

### Requirement: useTemplates hook

The system SHALL implement a `useTemplates` hook encapsulating templates query and mutations used by the templates route.

#### Scenario: Hook consumption

- **WHEN** the templates page mounts
- **THEN** it SHALL obtain data and actions from the hook

### Requirement: Remove placeholder copy

The templates route SHALL NOT rely on placeholder-only messaging for core CRUD; real forms and lists SHALL be present.

#### Scenario: Actionable UI

- **WHEN** the operator visits the templates page
- **THEN** they SHALL be able to list and manage templates without using Swagger alone
