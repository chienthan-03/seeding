## ADDED Requirements

### Requirement: Templates REST API

The system SHALL expose HTTP endpoints under `/api/templates` for managing `Template` records.

#### Scenario: Create template

- **WHEN** a client sends `POST /api/templates` with a valid body including at least `name` and `content`, and optional `variables`, `isActive`, and `platform`
- **THEN** the server SHALL create a template and SHALL return the created record

#### Scenario: List templates

- **WHEN** a client sends `GET /api/templates`
- **THEN** the server SHALL return all templates ordered by `createdAt` descending

#### Scenario: Update template

- **WHEN** a client sends `PATCH /api/templates/:id` with allowed fields
- **THEN** the server SHALL update the template and SHALL return the updated record

#### Scenario: Delete template

- **WHEN** a client sends `DELETE /api/templates/:id`
- **THEN** the server SHALL delete the template
