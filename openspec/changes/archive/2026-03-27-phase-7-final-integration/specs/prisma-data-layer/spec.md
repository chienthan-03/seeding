## ADDED Requirements

### Requirement: Prisma seed configuration

The project SHALL configure Prisma’s seed command in `backend/package.json` (or Prisma-recognized configuration) so that `prisma db seed` invokes the TypeScript seed entrypoint without ad-hoc manual steps, assuming migrations have been applied.

#### Scenario: Documented seed path

- **WHEN** a developer runs `npx prisma db seed` from `backend/`
- **THEN** Prisma SHALL execute the repository’s seed script using the configured command
