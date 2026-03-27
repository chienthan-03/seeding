## ADDED Requirements

### Requirement: Accounts REST API

The system SHALL expose HTTP endpoints under `/api/accounts` for managing `Account` records in the database using Prisma.

#### Scenario: Create account

- **WHEN** a client sends `POST /api/accounts` with a valid body including `platform` (FACEBOOK or TIKTOK), `username`, and `cookies` (JSON), and optional `displayName`, `proxyId`, and `dailyLimit`
- **THEN** the server SHALL create an account with `dailyLimit` defaulting to 50 when omitted and SHALL return the created record

#### Scenario: List accounts with proxy

- **WHEN** a client sends `GET /api/accounts`
- **THEN** the server SHALL return accounts ordered by `createdAt` descending and SHALL include each account’s related `proxy` when present

#### Scenario: Get account by id

- **WHEN** a client sends `GET /api/accounts/:id` with a valid id
- **THEN** the server SHALL return the account with related `proxy` and `jobs`

#### Scenario: Update account

- **WHEN** a client sends `PATCH /api/accounts/:id` with optional fields among `displayName`, `cookies`, `status`, `proxyId`, and `dailyLimit`
- **THEN** the server SHALL update the account and SHALL return the updated record

#### Scenario: Pause account

- **WHEN** a client sends `PATCH /api/accounts/:id/pause`
- **THEN** the server SHALL set the account `status` to `PAUSED` and SHALL return the updated record

#### Scenario: Delete account

- **WHEN** a client sends `DELETE /api/accounts/:id`
- **THEN** the server SHALL delete the account and SHALL conform to Prisma cascade rules for related data
