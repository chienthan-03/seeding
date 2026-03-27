## ADDED Requirements

### Requirement: Settings REST API

The system SHALL expose HTTP endpoints under `/api/settings` for reading and upserting `Setting` records keyed by string `key`.

#### Scenario: List all settings

- **WHEN** a client sends `GET /api/settings`
- **THEN** the server SHALL return all settings

#### Scenario: Get setting by key

- **WHEN** a client sends `GET /api/settings/:key` with a valid key
- **THEN** the server SHALL return the setting row or a not-found response when the key does not exist

#### Scenario: Upsert setting

- **WHEN** a client sends a mutating request to create or update a setting by key with `value` (JSON) and optional `description`
- **THEN** the server SHALL upsert the row in the database and SHALL return the persisted setting
