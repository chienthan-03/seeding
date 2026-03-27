# Seeding tool backend (NestJS)

## Prerequisites

- Node.js 20+
- PostgreSQL (see `DATABASE_URL` in `.env`)
- Redis when `QUEUE_ENABLED=true` (BullMQ)

## Setup

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate dev
```

Install Playwright’s Chromium binary (required for browser automation):

```bash
npx playwright install chromium
```

## Run

```bash
npm run start:dev
```

API base path: `/api` (see `main.ts`). With `QUEUE_ENABLED=true` and Redis running, BullMQ workers start with the app; set `QUEUE_ENABLED=false` for local work without Redis (queue routes use a no-op queue service).

## Queue test payload

`POST /api/queue/test/facebook` expects a JSON body that includes at least `jobId` and `accountId` matching rows in the database (create `Job` and `Account` first, e.g. via Prisma Studio or future Jobs API). Without valid IDs the Facebook processor will reject the job.
