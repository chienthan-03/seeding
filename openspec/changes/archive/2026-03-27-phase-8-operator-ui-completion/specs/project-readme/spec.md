## MODIFIED Requirements

### Requirement: Operations and structure sections

The README SHALL include sections for high-level usage (accounts, templates, jobs, monitoring), configuration pointers (settings UI / env), common development commands (migrate, Prisma Studio), a concise project tree overview, and troubleshooting for backend start, job processing, and frontend/API connectivity. The usage section SHALL state that accounts, templates, jobs, and application settings are manageable from the web UI after Phase 8 (Parser 8) operator UI completion, and SHALL NOT imply that operators must rely exclusively on `curl` or Swagger for those routine workflows.

#### Scenario: Operator orientation

- **WHEN** an operator needs to run migrations or debug CORS/API URL issues
- **THEN** the README SHALL point to the relevant commands or env variables

#### Scenario: Browser-first usage

- **WHEN** a new operator reads the usage section for day-to-day account, template, job, or settings management
- **THEN** they SHALL understand that the web application is the primary surface for those tasks when Phase 8 is complete
