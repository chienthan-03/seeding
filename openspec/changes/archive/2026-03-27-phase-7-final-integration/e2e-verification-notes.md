# Phase 7 E2E verification (session notes)

## Verified in this session

- **`npm run seed`** (from `backend/`): completed successfully; Prisma reported "Database seeded successfully".
- **Post-seed counts** (via `node` + `@prisma/client`): **5** `Setting` rows, **2** `Template` rows (matches seed script intent).

## Environment limitations

- **`docker-compose ps`**: No containers listed (stack not running via Compose in this session). Operators should run `docker-compose up -d` before relying on documented ports.
- **`curl http://localhost:3000/api/health`**: Returned HTTP 200 with HTML from a non–Nest app (port **3000** occupied by another process on this machine). Use a free port (e.g. set `PORT` in `backend/.env`) or stop the conflicting service before E2E.
- **Full API/UI pass** (Tasks 3.2–3.5): Not completed against a live Nest instance here due to the port conflict and no long-running dev server in this run. Follow README curl examples when the API is listening on the configured port.

## Suggested operator commands (when backend is on `http://localhost:3000`)

```bash
curl -s http://localhost:3000/api/health

curl -s -X POST http://localhost:3000/api/accounts \
  -H "Content-Type: application/json" \
  -d '{"platform":"FACEBOOK","username":"test_user","displayName":"Test User","cookies":{},"dailyLimit":10}'

curl -s http://localhost:3000/api/templates

curl -s -X POST http://localhost:3000/api/jobs \
  -H "Content-Type: application/json" \
  -d '{"accountId":"<account-id>","type":"FACEBOOK_GROUP","targetUrl":"https://facebook.com/groups/test","templateIds":["<template-id>"],"config":{"maxComments":1,"delayMin":5,"delayMax":10}}'
```

Replace `<account-id>` and `<template-id>` from POST/GET responses.

## OpenSpec archive

Initial `openspec archive` partially applied then aborted on `prisma-data-layer` validation. Canonical specs under `openspec/specs/` were updated manually: `prisma-data-layer` (Purpose + seed requirement), `project-readme`, and Purpose text for `database-seeding` / `e2e-verification`.
