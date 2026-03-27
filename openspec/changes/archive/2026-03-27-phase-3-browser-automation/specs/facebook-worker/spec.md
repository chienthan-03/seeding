## ADDED Requirements

### Requirement: Template-only comment generation

The Facebook worker SHALL generate comment text only from active templates loaded from the database by identifiers provided in job configuration, substituting `{{variable}}` placeholders using arrays defined in each template’s `variables` JSON. The worker SHALL NOT call AI or OpenRouter for comment text in this phase.

#### Scenario: Template selected and rendered

- **WHEN** the job configuration includes one or more template IDs and matching active templates exist
- **THEN** the worker SHALL pick a template from that set and produce a final string with variables replaced from random choices per key

#### Scenario: No usable templates

- **WHEN** no active templates match the configured IDs
- **THEN** the worker SHALL fail the run with a clear error without posting comments

### Requirement: Facebook group job execution

For job type `FACEBOOK_GROUP`, the worker SHALL open Facebook with the account session, verify login state, abort early if captcha or ban heuristics trigger, navigate to the configured group `targetUrl`, scroll and sample feed posts, and attempt to post rendered template comments up to the configured maximum with inter-comment delays.

#### Scenario: Successful path updates account counters

- **WHEN** at least one comment is posted successfully
- **THEN** the worker SHALL increment account `commentedToday` by the number of comments posted and set `lastCommentAt` and `lastUsedAt` timestamps

### Requirement: Nest workers module

The system SHALL provide a NestJS module that registers the Facebook worker (and future workers) and imports the browser module so the Facebook worker can receive `BrowserService` and Prisma dependencies.

#### Scenario: Injectable Facebook worker

- **WHEN** the queue processor requests the Facebook worker from the DI container
- **THEN** the Facebook worker SHALL be instantiated with required dependencies
