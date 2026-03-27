# Facebook & TikTok Seeding Tool

Internal automation tool for posting comments on Facebook groups and TikTok videos.

## Legal notice

This tool automates interactions on platforms that may prohibit automation in their terms of service. Use at your own risk. Account bans, loss of access, and legal consequences are possible. This software is for authorized internal use only.

## Features

- Multi-platform support (Facebook and TikTok)
- Template-based and AI-assisted comments
- Anti-detection-oriented workflows (use responsibly)
- Monitoring dashboard and recent activity
- Multiple account management
- Proxy support
- Rate limiting and health monitoring
- Telegram alerts (when configured)

## Tech stack

| Layer | Stack |
| --- | --- |
| Backend | NestJS, Prisma, PostgreSQL, BullMQ, Redis, Playwright |
| Frontend | React, Vite, TanStack Router, TanStack Query, Tailwind CSS, shadcn/ui |

## Prerequisites

- Node.js 20+
- Docker and Docker Compose
- Git (optional, for version control)

## Installation

### 1. Clone and enter the repository

```bash
git clone <your-repo-url>
cd seeding
```

### 2. Start infrastructure

From the repository root:

```bash
docker-compose up -d
```

This starts:

- **PostgreSQL 16** on port **5432**, database name **`seeding`**, user **`admin`**, password **`admin`** (see `docker-compose.yml`).
- **Redis 7** on port **6379**.

### 3. Backend

```bash
cd backend
npm install
cp .env.example .env
# Ensure DATABASE_URL matches Docker, e.g.:
# postgresql://admin:admin@localhost:5432/seeding
npx prisma migrate dev
npm run seed
npm run start:dev
```

- **API base URL:** `http://localhost:3000/api` (global prefix `api`, port from `PORT` or `3000`).
- **Health:** `GET http://localhost:3000/api/health`
- **Swagger UI:** `http://localhost:3000/api/docs`

### 4. Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Default: VITE_API_URL=http://localhost:3000/api
npm run dev
```

- **App:** `http://localhost:5173`
- Main routes include `/dashboard`, `/accounts`, `/jobs`, `/templates`, `/settings` (TanStack Router file routes).

## Usage (overview)

Day-to-day operator work is intended to run in the **web UI** (Vite dev server or built static assets). Use **Accounts**, **Templates**, **Jobs**, and **Settings** from the sidebar; you do not need `curl` or Swagger for those flows. The REST API and Swagger UI remain available for automation, scripts, and debugging.

1. **Accounts** (`/accounts`) — Add accounts with platform, username, session **cookies** (JSON), optional proxy and daily limit; list, pause, or delete.
2. **Templates** (`/templates`) — Create and edit comment templates (optional variables JSON); seed data includes starters after `npm run seed`.
3. **Jobs** (`/jobs`) — Create jobs (type, account, templates, delays/limits, optional AI); pause, resume, or cancel from the list.
4. **Dashboard** (`/dashboard`) — Stats and recent activity.

Configure API keys and Telegram in **Settings** (`/settings`) or via env as needed.

### Quick verification (smoke)

With stack running: open **Accounts** → **Add account** (UI) → confirm the row appears. Optionally add a template and a job, then watch **Dashboard**. For deeper checks, use the E2E notes in the implementation plan (Task 19); prefer UI steps where this README lists them.

## Development

```bash
# Backend (watch mode)
cd backend && npm run start:dev

# Frontend (Vite)
cd frontend && npm run dev

# Prisma migrations
cd backend && npx prisma migrate dev

# Prisma Studio
cd backend && npx prisma studio

# Seed database (after migrations)
cd backend && npm run seed
```

## Project structure

```
.
├── backend/           # NestJS API, Prisma, workers, queue
│   ├── prisma/      # schema, migrations, seed.ts
│   └── src/
├── frontend/          # Vite + React SPA
│   └── src/
├── docker-compose.yml
└── README.md
```

## Troubleshooting

### Backend will not start

- Confirm containers: `docker-compose ps`
- Check `DATABASE_URL` in `backend/.env`
- Run `npx prisma migrate status` in `backend/`
- Inspect logs: `docker-compose logs postgres` or `redis`

### Jobs not processing

- Set `QUEUE_ENABLED=true` and ensure Redis is reachable (`REDIS_URL` in `backend/.env`)
- Check worker logs in the terminal where the backend runs

### Frontend cannot reach the API

- Verify `VITE_API_URL` in `frontend/.env` (e.g. `http://localhost:3000/api`)
- Confirm CORS: backend allows `http://localhost:5173` in `main.ts`
- Confirm the backend is listening on the expected port

## License

Internal use only. Not for redistribution.
