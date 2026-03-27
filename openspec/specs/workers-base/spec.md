## ADDED Requirements

### Requirement: Abstract worker contract

The system SHALL define an abstract base worker class that declares a `run(account, config)` method returning a structured result containing success count, failure count, and an append-only log list suitable for aggregation by callers.

#### Scenario: Worker entrypoint

- **WHEN** a concrete worker implements the base worker
- **THEN** callers SHALL invoke `run` to execute a single automation session for that platform

### Requirement: Human-like interaction helpers

The base worker SHALL expose protected helpers for random delays between bounds (seconds), human-like typing into a selector, smooth scrolling with follow-up delay, and random mouse movement within the page viewport.

#### Scenario: Random delay bounds

- **WHEN** a helper requests a delay between configured minimum and maximum seconds
- **THEN** the implementation SHALL wait a duration within those inclusive bounds

### Requirement: Captcha and ban heuristics

The base worker SHALL expose protected methods to detect common captcha iframes or markers and to scan visible page text for ban or restriction phrases, returning boolean results without solving challenges.

#### Scenario: Captcha detection returns true when present

- **WHEN** the page DOM contains elements matching documented captcha selectors
- **THEN** the captcha check SHALL return true

### Requirement: Job log persistence from workers

The base worker SHALL persist structured entries to the `JobLog` model via Prisma for actions such as successful comments or failures, including action name, success flag, optional post URL, comment text, structured result payload compatible with JSON columns, and optional error message.

#### Scenario: Log links to job

- **WHEN** the worker records an action for a job identifier
- **THEN** a new `JobLog` row SHALL be created associated with that job
