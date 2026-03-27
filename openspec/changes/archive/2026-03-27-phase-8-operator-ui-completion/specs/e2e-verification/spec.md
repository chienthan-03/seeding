## MODIFIED Requirements

### Requirement: Account creation via API

The procedure SHALL include creating an account **either** using the Accounts UI create dialog with fields matching the current create-account contract (`POST /api/accounts` payload), **or** using `POST /api/accounts` directly with JSON matching that contract. When the UI create flow is implemented (Phase 8 complete), the procedure SHALL prefer the UI path unless debugging API-only issues.

#### Scenario: Account persisted

- **WHEN** the create succeeds via UI or API
- **THEN** the response or subsequent list SHALL include an `id` usable in subsequent job creation steps
