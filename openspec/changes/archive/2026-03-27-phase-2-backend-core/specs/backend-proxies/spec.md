## ADDED Requirements

### Requirement: Proxies REST API

The system SHALL expose HTTP endpoints under `/api/proxies` for managing `Proxy` records.

#### Scenario: Create proxy

- **WHEN** a client sends `POST /api/proxies` with a valid body including `host` and `port`, and optional `username`, `password`, `status`, and `country`
- **THEN** the server SHALL create a proxy and SHALL return the created record

#### Scenario: List proxies

- **WHEN** a client sends `GET /api/proxies`
- **THEN** the server SHALL return proxies ordered by creation (newest first) or another deterministic order

#### Scenario: Get proxy by id

- **WHEN** a client sends `GET /api/proxies/:id` with a valid id
- **THEN** the server SHALL return the proxy record

#### Scenario: Update proxy

- **WHEN** a client sends `PATCH /api/proxies/:id` with allowed fields
- **THEN** the server SHALL update the proxy and SHALL return the updated record

#### Scenario: Delete proxy

- **WHEN** a client sends `DELETE /api/proxies/:id`
- **THEN** the server SHALL delete the proxy
