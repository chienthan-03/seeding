# project-readme Specification

## Purpose

Repository-root documentation so operators can install, run, and troubleshoot the Facebook & TikTok seeding tool without guessing ports, env files, or layout.

## Requirements

### Requirement: Root README presence

The repository SHALL contain a `README.md` at the monorepo root (alongside `docker-compose.yml`) that describes the Facebook & TikTok seeding tool purpose for internal operators.

#### Scenario: Discoverable documentation

- **WHEN** a developer opens the repository root in GitHub or a file explorer
- **THEN** `README.md` SHALL be visible without navigating into `backend/` or `frontend/` only

### Requirement: Legal and risk notice

The README SHALL include a prominent warning that automation may violate platform terms and carry ban/legal risk, and that use is at the operator’s own risk.

#### Scenario: Risk visibility

- **WHEN** a new reader scans the README before setup
- **THEN** they SHALL encounter the legal/risk section before or within the first major sections after the title

### Requirement: Setup instructions accuracy

The README SHALL document prerequisites (Node.js major version, Docker, Git), cloning, starting Docker services, backend install/migrate/seed/start, frontend install/dev, and URLs for frontend dev server, API base path, and health endpoint—using values consistent with the codebase at implementation time (ports, path prefixes such as `/api`).

#### Scenario: Follow-the-docs bootstrap

- **WHEN** a developer with a clean machine follows the README sequentially with valid `.env` files
- **THEN** they SHALL be able to reach the health endpoint and the frontend dev URL without guessing undocumented ports

### Requirement: Operations and structure sections

The README SHALL include sections for high-level usage (accounts, templates, jobs, monitoring), configuration pointers (settings UI / env), common development commands (migrate, Prisma Studio), a concise project tree overview, and troubleshooting for backend start, job processing, and frontend/API connectivity. The usage section SHALL state that accounts, templates, jobs, and application settings are manageable from the web UI after Phase 8 (Parser 8) operator UI completion, and SHALL NOT imply that operators must rely exclusively on `curl` or Swagger for those routine workflows.

#### Scenario: Operator orientation

- **WHEN** an operator needs to run migrations or debug CORS/API URL issues
- **THEN** the README SHALL point to the relevant commands or env variables

#### Scenario: Browser-first usage

- **WHEN** a new operator reads the usage section for day-to-day account, template, job, or settings management
- **THEN** they SHALL understand that the web application is the primary surface for those tasks when Phase 8 is complete

### Requirement: License scope

The README SHALL state internal-use-only licensing or equivalent restriction consistent with the product owner’s intent.

#### Scenario: Usage boundary

- **WHEN** external readers find the repository
- **THEN** licensing expectations SHALL be explicit
