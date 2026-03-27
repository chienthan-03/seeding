## ADDED Requirements

### Requirement: Anti-detection helpers

The system SHALL provide an injectable service that supplies rotated desktop Chrome user agents and injects browser-init scripts on each new browser context to reduce common automation signals (including overriding `navigator.webdriver`, defining plausible `plugins` and `languages`, and handling `permissions.query` for notifications consistently).

#### Scenario: Init scripts applied to new context

- **WHEN** application code creates a Playwright browser context through the browser service
- **THEN** the anti-detection init scripts SHALL run before page scripts on pages created in that context

### Requirement: Playwright browser and context lifecycle

The system SHALL provide an injectable browser service that launches Chromium with flags suitable for automation resistance (including disabling `AutomationControlled` blink feature where applicable) and creates browser contexts that include Vietnamese locale, Ho Chi Minh timezone, viewport 1920×1080, and storage state derived from the account’s saved cookies.

#### Scenario: Context uses account cookies

- **WHEN** the browser service creates a context for an account that has valid cookie storage in persistence
- **THEN** the resulting context SHALL load those cookies such that session-backed requests use the account session

#### Scenario: Optional HTTP proxy on context

- **WHEN** the account includes an associated proxy with host and port (and optional credentials)
- **THEN** the browser context SHALL route traffic through that proxy per Playwright proxy configuration

### Requirement: Browser module registration

The system SHALL register browser and anti-detection services in a NestJS module that exports the browser service for injection by workers and other modules.

#### Scenario: Module export

- **WHEN** a consuming module imports the browser module
- **THEN** it SHALL be able to inject the browser service in constructors
