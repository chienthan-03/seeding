## 1. Dependencies and cross-cutting setup

- [x] 1.1 Add npm dependencies: `@nestjs/bullmq`, `bullmq`, and `ioredis` (if not already present)
- [x] 1.2 Ensure `class-validator` and `class-transformer` are used for DTOs; register global `ValidationPipe` in `main.ts` with `whitelist` (and `forbidNonWhitelisted` if aligned with project norms)
- [x] 1.3 Confirm `backend/.env.example` documents Redis variables used by BullMQ (`REDIS_URL` and/or `REDIS_HOST` / `REDIS_PORT`)

## 2. Accounts module (`backend-accounts`)

- [x] 2.1 Create `CreateAccountDto` and `UpdateAccountDto` with validation decorators matching Prisma `Account` fields and enums
- [x] 2.2 Implement `AccountsService` with create, findAll (include `proxy`, order by `createdAt` desc), findOne (include `proxy`, `jobs`), update, remove, and pause
- [x] 2.3 Implement `AccountsController` with routes: `POST /`, `GET /`, `GET /:id`, `PATCH /:id`, `DELETE /:id`, `PATCH /:id/pause`
- [x] 2.4 Create `AccountsModule` and register controller + service; export `AccountsService`
- [x] 2.5 Import `AccountsModule` in `AppModule`

## 3. Templates module (`backend-templates`)

- [x] 3.1 Add DTOs for create/update `Template` (name, content, variables, isActive, platform)
- [x] 3.2 Implement `TemplatesService` with create, findAll, update, remove
- [x] 3.3 Implement `TemplatesController` and `TemplatesModule`; import in `AppModule`

## 4. Proxies module (`backend-proxies`)

- [x] 4.1 Add DTOs for create/update `Proxy` (host, port, credentials, status, country)
- [x] 4.2 Implement `ProxiesService` with create, findAll, findOne, update, remove
- [x] 4.3 Implement `ProxiesController` and `ProxiesModule`; import in `AppModule`

## 5. Settings module (`backend-settings`)

- [x] 5.1 Implement `SettingsService` with getAll, getByKey, and upsert by key
- [x] 5.2 Implement `SettingsController` with `GET /`, `GET /:key`, and mutating route for upsert; create `SettingsModule` and import in `AppModule`

## 6. BullMQ queue (`bullmq-queue`)

- [x] 6.1 Create `QueueModule` with `BullModule.forRoot` using `ConfigService` to resolve Redis from `REDIS_URL` or host/port env vars
- [x] 6.2 Register queues `facebook` and `tiktok` via `BullModule.registerQueue`
- [x] 6.3 Implement `QueueService` with `addFacebookJob` and `addTikTokJob` (job name `comment`, retries, exponential backoff, `removeOnComplete` / `removeOnFail` as in design/plan)
- [x] 6.4 Implement `FacebookProcessor` and `TikTokProcessor` as `WorkerHost` stubs that log and return success
- [x] 6.5 Export `QueueService` from `QueueModule` and import `QueueModule` in `AppModule`

## 7. Verification

- [x] 7.1 Manually verify accounts CRUD and pause via curl or HTTP client against `/api/accounts`
- [x] 7.2 Smoke-test templates, proxies, and settings endpoints
- [x] 7.3 Start backend with Redis running; confirm no BullMQ connection errors and processors are registered
- [x] 7.4 Run backend unit/e2e tests if present and fix regressions
