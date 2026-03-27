## ADDED Requirements

### Requirement: Accounts list query

The accounts route SHALL load the account list using TanStack Query with a stable query key (for example `accounts`) and SHALL call the shared API client to obtain data from `GET /api/accounts`.

#### Scenario: Loading state

- **WHEN** the accounts request is in flight
- **THEN** the UI SHALL show a loading indicator or skeleton until data resolves

### Requirement: Accounts table columns

The accounts table SHALL display at least: platform, username, status, health (visual bar and numeric percentage), comments today versus daily limit, last used timestamp (or "Never"), and action controls.

#### Scenario: Row rendering

- **WHEN** the API returns one or more accounts
- **THEN** each row SHALL render the listed fields using the shared `Account` type fields

### Requirement: Account status presentation

The system SHALL render account `status` using a distinct visual treatment per status value (for example badge colors for ACTIVE, PAUSED, BANNED, WARNING).

#### Scenario: Status badge

- **WHEN** an account has status `ACTIVE`
- **THEN** the UI SHALL show a clearly distinguishable status label from `PAUSED` or `BANNED`

### Requirement: Pause and delete mutations

The accounts route SHALL expose actions to pause an account (via `PATCH /api/accounts/:id/pause`) and delete an account (via `DELETE /api/accounts/:id`) using TanStack Query mutations that invalidate the accounts query on success.

#### Scenario: Cache refresh after mutation

- **WHEN** a pause or delete mutation succeeds
- **THEN** the accounts list SHALL refetch or update so the table reflects server state

### Requirement: Toast notifications for mutations

The system SHALL show success and error toasts (using Sonner) for create/pause/delete operations initiated from the accounts flow, with error text derived from the API error when available.

#### Scenario: Error feedback

- **WHEN** a mutation fails with a server error body
- **THEN** the operator SHALL see an error toast with a meaningful message

### Requirement: useAccounts hook

The system SHALL implement a `useAccounts` hook (or equivalent module) that encapsulates the accounts query and mutations used by the accounts page and exports the data and mutation handlers consumed by the route component.

#### Scenario: Hook consumption

- **WHEN** the accounts page component mounts
- **THEN** it SHALL obtain data and actions from the hook without duplicating query key strings across files

### Requirement: Add Account affordance

The accounts page SHALL include an "Add Account" primary action in the header area. The full create-account form MAY be deferred; the control SHALL be present for future wiring.

#### Scenario: Button visible

- **WHEN** the operator views the accounts page
- **THEN** an Add Account control SHALL be visible in the header region

### Requirement: Global toast host

The application root SHALL render the Sonner `Toaster` component (position configurable, for example top-right) so mutation toasts from the accounts flow are visible.

#### Scenario: Toaster mounted

- **WHEN** a toast is triggered from the accounts page
- **THEN** the toast SHALL appear on screen
