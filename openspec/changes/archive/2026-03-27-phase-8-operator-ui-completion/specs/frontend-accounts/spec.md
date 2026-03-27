## REMOVED Requirements

### Requirement: Add Account affordance

**Reason:** Superseded by a mandatory create-account flow required for Phase 8 operator completeness.

**Migration:** Implement the "Add Account create flow" requirement below; the primary header control SHALL open the create dialog instead of a stub toast.

## ADDED Requirements

### Requirement: Add Account create flow

The accounts route SHALL provide a working create-account flow: an "Add Account" (or equivalent) control SHALL open a dialog containing a form validated with a Zod schema aligned with `CreateAccountDto` (`platform`, `username`, optional `displayName`, `cookies` as JSON parsed from a textarea with friendly errors on invalid JSON, optional `proxyId`, optional `dailyLimit`). Submit SHALL call `POST /api/accounts` via the shared API client and `useAccounts` (or equivalent) mutation, invalidate the accounts query on success, show Sonner success/error toasts, and close the dialog on success.

#### Scenario: Successful create

- **WHEN** the operator submits valid data matching server validation
- **THEN** the new account SHALL appear in the table after refresh and a success toast SHALL be shown

#### Scenario: Invalid cookies JSON

- **WHEN** the operator enters non-JSON text in the cookies field
- **THEN** the UI SHALL block submit or show a clear validation message before calling the API

### Requirement: Create account form accessibility

The create-account dialog SHALL use labels associated with inputs, a primary submit action, and keyboard-dismissible dialog behavior consistent with shadcn/Radix dialog patterns.

#### Scenario: Dialog focus

- **WHEN** the dialog opens
- **THEN** focus SHALL move into the dialog and the operator SHALL be able to complete the flow using keyboard where applicable
