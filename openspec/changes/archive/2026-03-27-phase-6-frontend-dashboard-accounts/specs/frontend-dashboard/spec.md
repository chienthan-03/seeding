## ADDED Requirements

### Requirement: Dashboard statistics query

The dashboard route SHALL use TanStack Query to fetch `GET /api/dashboard/stats` and SHALL expose a loading state until the first successful response or definitive error.

#### Scenario: Stats display

- **WHEN** the stats request succeeds
- **THEN** the UI SHALL render metric values for active accounts, running jobs, comments today (with success rate context), and failed today consistent with the backend payload (`activeAccounts`, `totalAccounts`, `runningJobs`, `totalJobs`, `commentsToday`, `failedToday`, `successRate`)

### Requirement: Dashboard statistics refetch interval

The dashboard SHALL refetch dashboard statistics on a periodic interval (for example every 10 seconds) while the page remains mounted, unless a project-standard constant overrides the interval.

#### Scenario: Live updates

- **WHEN** the operator leaves the dashboard open
- **THEN** the stats query SHALL automatically refetch at the configured interval without a full page reload

### Requirement: Recent activity query

The dashboard SHALL fetch recent activity via `GET /api/dashboard/recent` using TanStack Query and SHALL refetch on an interval (for example every 5 seconds) while mounted.

#### Scenario: Recent list rendering

- **WHEN** the recent activity request returns a non-empty array
- **THEN** the UI SHALL list each item showing action, account username, platform, success indicator, and a human-readable time derived from `timestamp`

### Requirement: Dashboard presentation components

The dashboard SHALL present statistics using shadcn `Card` components (or equivalent project UI primitives) and Lucide icons for visual affordances in the stat headers.

#### Scenario: Empty activity

- **WHEN** the recent activity array is empty
- **THEN** the UI SHALL not crash and SHALL show an empty state or empty list consistent with design

### Requirement: React Query provider

The application root SHALL wrap the router in a `QueryClientProvider` with a `QueryClient` instance so dashboard queries participate in the shared cache.

#### Scenario: Provider present

- **WHEN** the application renders
- **THEN** TanStack Query hooks on the dashboard route SHALL function without missing-context errors
