# Facebook & TikTok Seeding Tool Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an internal automation tool for posting comments on Facebook groups and TikTok videos with AI-powered content generation, anti-detection measures, and real-time monitoring.

**Architecture:** Monolithic NestJS backend with BullMQ job queue for background workers, React frontend with TanStack Router for monitoring dashboard. Playwright for browser automation with anti-detection techniques. PostgreSQL for data persistence.

**Tech Stack:** NestJS, React 19, Vite, TanStack Router, Prisma, PostgreSQL, BullMQ, Redis, Playwright, OpenRouter API, TailwindCSS, shadcn/ui

---

## Phase 1: Project Setup & Infrastructure

### Task 1: Initialize Backend (NestJS)

**Files:**
- Create: `backend/package.json`
- Create: `backend/tsconfig.json`
- Create: `backend/src/main.ts`
- Create: `backend/src/app.module.ts`
- Create: `backend/.env.example`

- [ ] **Step 1: Create backend directory and initialize NestJS**

```bash
mkdir backend
cd backend
npm init -y
npm install @nestjs/common @nestjs/core @nestjs/platform-express reflect-metadata rxjs
npm install -D @nestjs/cli typescript @types/node ts-node
npx nest new . --skip-install
```

- [ ] **Step 2: Install core dependencies**

```bash
npm install @nestjs/config @nestjs/bull bullmq prisma @prisma/client
npm install @nestjs/schedule playwright axios
npm install -D @types/express
```

- [ ] **Step 3: Create environment file template**

Create `backend/.env.example`:
```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://user:pass@localhost:5432/seeding
REDIS_URL=redis://localhost:6379
```

- [ ] **Step 4: Update main.ts with CORS and port configuration**

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: ['http://localhost:5173'],
    credentials: true,
  });
  app.setGlobalPrefix('api');
  await app.listen(process.env.PORT || 3000);
  console.log(`Backend running on http://localhost:${process.env.PORT || 3000}`);
}
bootstrap();
```

- [ ] **Step 5: Test backend starts successfully**

Run: `npm run start:dev`
Expected: Server starts on http://localhost:3000

- [ ] **Step 6: Commit**

```bash
git add backend/
git commit -m "feat: initialize NestJS backend with basic configuration"
```

---

### Task 2: Setup Database with Prisma

**Files:**
- Create: `backend/prisma/schema.prisma`
- Create: `backend/src/common/database/prisma.service.ts`
- Create: `backend/src/common/database/prisma.module.ts`

- [ ] **Step 1: Initialize Prisma**

```bash
cd backend
npx prisma init
```

- [ ] **Step 2: Write complete Prisma schema**

Create `backend/prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model Account {
  id          String        @id @default(cuid())
  platform    Platform
  username    String
  displayName String?
  cookies     Json
  status      AccountStatus @default(ACTIVE)
  health      Int           @default(100)
  
  dailyLimit     Int      @default(50)
  commentedToday Int      @default(0)
  lastCommentAt  DateTime?
  
  proxyId   String?
  proxy     Proxy?  @relation(fields: [proxyId], references: [id])
  
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
  lastUsedAt DateTime?
  
  jobs Job[]
  
  @@index([platform, status])
}

enum Platform {
  FACEBOOK
  TIKTOK
}

enum AccountStatus {
  ACTIVE
  PAUSED
  BANNED
  WARNING
}

model Proxy {
  id       String      @id @default(cuid())
  host     String
  port     Int
  username String?
  password String?
  status   ProxyStatus @default(ACTIVE)
  country  String?
  
  lastCheckedAt DateTime?
  createdAt     DateTime  @default(now())
  
  accounts Account[]
  
  @@index([status])
}

enum ProxyStatus {
  ACTIVE
  INACTIVE
  FAILED
}

model Job {
  id        String    @id @default(cuid())
  accountId String
  account   Account   @relation(fields: [accountId], references: [id], onDelete: Cascade)
  type      JobType
  
  targetUrl String?
  targetId  String?
  
  useAI       Boolean  @default(false)
  templateIds String[]
  aiPrompt    String?
  
  status   JobStatus @default(PENDING)
  progress Int       @default(0)
  
  scheduledFor DateTime?
  startedAt    DateTime?
  completedAt  DateTime?
  
  totalAttempts Int     @default(0)
  successCount  Int     @default(0)
  failureCount  Int     @default(0)
  errorMessage  String?
  
  config Json
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  logs JobLog[]
  
  @@index([accountId, status])
  @@index([status, scheduledFor])
}

enum JobType {
  FACEBOOK_GROUP
  FACEBOOK_VIRAL
  TIKTOK_HASHTAG
  TIKTOK_VIRAL
}

enum JobStatus {
  PENDING
  RUNNING
  PAUSED
  COMPLETED
  FAILED
  CANCELLED
}

model JobLog {
  id        String   @id @default(cuid())
  jobId     String
  job       Job      @relation(fields: [jobId], references: [id], onDelete: Cascade)
  action    String
  postUrl   String?
  postTitle String?
  comment   String?
  result    Json?
  success   Boolean
  error     String?
  timestamp DateTime @default(now())
  
  @@index([jobId, timestamp])
}

model Template {
  id        String    @id @default(cuid())
  name      String
  content   String
  variables Json?
  isActive  Boolean   @default(true)
  platform  Platform?
  
  useCount  Int       @default(0)
  lastUsed  DateTime?
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  @@index([platform, isActive])
}

model Setting {
  key         String   @id
  value       Json
  description String?
  updatedAt   DateTime @updatedAt
}
```

- [ ] **Step 3: Create Prisma service**

Create `backend/src/common/database/prisma.service.ts`:
```typescript
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
    console.log('Database connected');
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

- [ ] **Step 4: Create Prisma module**

Create `backend/src/common/database/prisma.module.ts`:
```typescript
import { Module, Global } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

- [ ] **Step 5: Import PrismaModule in AppModule**

Modify `backend/src/app.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './common/database/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
  ],
})
export class AppModule {}
```

- [ ] **Step 6: Generate Prisma client and run migration**

```bash
npx prisma generate
npx prisma migrate dev --name init
```

Expected: Migration successful, database tables created

- [ ] **Step 7: Commit**

```bash
git add backend/prisma backend/src/common/database
git commit -m "feat: setup Prisma with complete database schema"
```

---

### Task 3: Setup Docker Compose for Redis & PostgreSQL

**Files:**
- Create: `docker-compose.yml`
- Create: `.env`

- [ ] **Step 1: Create Docker Compose file**

Create `docker-compose.yml`:
```yaml
version: '3.8'

services:
  redis:
    image: redis:7-alpine
    ports:
      - '6379:6379'
    volumes:
      - redis_data:/data
    healthcheck:
      test: ['CMD', 'redis-cli', 'ping']
      interval: 5s
      timeout: 3s
      retries: 5

  postgres:
    image: postgres:16-alpine
    ports:
      - '5432:5432'
    environment:
      POSTGRES_DB: seeding
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U user']
      interval: 5s
      timeout: 3s
      retries: 5

volumes:
  redis_data:
  postgres_data:
```

- [ ] **Step 2: Create .env file**

Create `.env`:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/seeding
REDIS_URL=redis://localhost:6379
```

- [ ] **Step 3: Start Docker containers**

Run: `docker-compose up -d`
Expected: Redis and PostgreSQL containers running

- [ ] **Step 4: Verify services are accessible**

Run: 
```bash
docker-compose ps
redis-cli ping
```
Expected: Redis responds with PONG

- [ ] **Step 5: Commit**

```bash
git add docker-compose.yml .env
git commit -m "feat: add Docker Compose for Redis and PostgreSQL"
```

---

### Task 4: Initialize Frontend (React + Vite)

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/vite.config.ts`
- Create: `frontend/tsconfig.json`
- Create: `frontend/tailwind.config.js`
- Create: `frontend/src/main.tsx`
- Create: `frontend/src/App.tsx`
- Create: `frontend/.env`

- [ ] **Step 1: Create Vite React app**

```bash
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
```

- [ ] **Step 2: Install core dependencies**

```bash
npm install @tanstack/react-router @tanstack/react-query axios zustand
npm install react-hook-form zod @hookform/resolvers sonner
npm install -D @tanstack/router-vite-plugin
```

- [ ] **Step 3: Install TailwindCSS and shadcn/ui**

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
npx shadcn-ui@latest init
```

Follow prompts:
- Style: Default
- Base color: Slate
- CSS variables: Yes

- [ ] **Step 4: Configure Vite with TanStack Router plugin**

Modify `frontend/vite.config.ts`:
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { TanStackRouterVite } from '@tanstack/router-vite-plugin';
import path from 'path';

export default defineConfig({
  plugins: [react(), TanStackRouterVite()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
  },
});
```

- [ ] **Step 5: Create .env file**

Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:3000/api
```

- [ ] **Step 6: Test frontend starts successfully**

Run: `npm run dev`
Expected: Frontend starts on http://localhost:5173

- [ ] **Step 7: Commit**

```bash
git add frontend/
git commit -m "feat: initialize React frontend with Vite and TailwindCSS"
```

---

## Phase 2: Backend Core Implementation

### Task 5: Implement Accounts Module

**Files:**
- Create: `backend/src/modules/accounts/accounts.module.ts`
- Create: `backend/src/modules/accounts/accounts.controller.ts`
- Create: `backend/src/modules/accounts/accounts.service.ts`
- Create: `backend/src/modules/accounts/dto/create-account.dto.ts`
- Create: `backend/src/modules/accounts/dto/update-account.dto.ts`

- [ ] **Step 1: Create DTOs**

Create `backend/src/modules/accounts/dto/create-account.dto.ts`:
```typescript
export class CreateAccountDto {
  platform: 'FACEBOOK' | 'TIKTOK';
  username: string;
  displayName?: string;
  cookies: any;
  proxyId?: string;
  dailyLimit?: number;
}
```

Create `backend/src/modules/accounts/dto/update-account.dto.ts`:
```typescript
export class UpdateAccountDto {
  displayName?: string;
  cookies?: any;
  status?: 'ACTIVE' | 'PAUSED' | 'BANNED' | 'WARNING';
  proxyId?: string;
  dailyLimit?: number;
}
```

- [ ] **Step 2: Implement accounts service**

Create `backend/src/modules/accounts/accounts.service.ts`:
```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';

@Injectable()
export class AccountsService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateAccountDto) {
    return this.prisma.account.create({
      data: {
        platform: data.platform,
        username: data.username,
        displayName: data.displayName,
        cookies: data.cookies,
        proxyId: data.proxyId,
        dailyLimit: data.dailyLimit || 50,
      },
    });
  }

  async findAll() {
    return this.prisma.account.findMany({
      include: { proxy: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.account.findUnique({
      where: { id },
      include: { proxy: true, jobs: true },
    });
  }

  async update(id: string, data: UpdateAccountDto) {
    return this.prisma.account.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.account.delete({ where: { id } });
  }

  async pause(id: string) {
    return this.prisma.account.update({
      where: { id },
      data: { status: 'PAUSED' },
    });
  }
}
```

- [ ] **Step 3: Implement accounts controller**

Create `backend/src/modules/accounts/accounts.controller.ts`:
```typescript
import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';

@Controller('accounts')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Post()
  create(@Body() createAccountDto: CreateAccountDto) {
    return this.accountsService.create(createAccountDto);
  }

  @Get()
  findAll() {
    return this.accountsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.accountsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAccountDto: UpdateAccountDto) {
    return this.accountsService.update(id, updateAccountDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.accountsService.remove(id);
  }

  @Patch(':id/pause')
  pause(@Param('id') id: string) {
    return this.accountsService.pause(id);
  }
}
```

- [ ] **Step 4: Create accounts module**

Create `backend/src/modules/accounts/accounts.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { AccountsController } from './accounts.controller';
import { AccountsService } from './accounts.service';

@Module({
  controllers: [AccountsController],
  providers: [AccountsService],
  exports: [AccountsService],
})
export class AccountsModule {}
```

- [ ] **Step 5: Import AccountsModule in AppModule**

Modify `backend/src/app.module.ts`:
```typescript
import { AccountsModule } from './modules/accounts/accounts.module';
// ... other imports

@Module({
  imports: [
    // ... existing imports
    AccountsModule,
  ],
})
export class AppModule {}
```

- [ ] **Step 6: Test accounts API endpoints**

Run:
```bash
# Create account
curl -X POST http://localhost:3000/api/accounts \
  -H "Content-Type: application/json" \
  -d '{"platform":"FACEBOOK","username":"test","cookies":{}}'

# Get all accounts
curl http://localhost:3000/api/accounts
```

Expected: Account created and retrieved successfully

- [ ] **Step 7: Commit**

```bash
git add backend/src/modules/accounts
git commit -m "feat: implement accounts module with CRUD operations"
```

---

### Task 6: Implement Templates, Proxies, and Settings Modules

**Files:**
- Create: `backend/src/modules/templates/` (module, controller, service)
- Create: `backend/src/modules/proxies/` (module, controller, service)
- Create: `backend/src/modules/settings/` (module, controller, service)

- [ ] **Step 1: Create templates module**

Create `backend/src/modules/templates/templates.service.ts`:
```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';

@Injectable()
export class TemplatesService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    return this.prisma.template.create({ data });
  }

  async findAll() {
    return this.prisma.template.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, data: any) {
    return this.prisma.template.update({ where: { id }, data });
  }

  async remove(id: string) {
    return this.prisma.template.delete({ where: { id } });
  }
}
```

Create `backend/src/modules/templates/templates.controller.ts`:
```typescript
import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { TemplatesService } from './templates.service';

@Controller('templates')
export class TemplatesController {
  constructor(private readonly service: TemplatesService) {}

  @Post()
  create(@Body() data: any) {
    return this.service.create(data);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.service.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
```

Create `backend/src/modules/templates/templates.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { TemplatesController } from './templates.controller';
import { TemplatesService } from './templates.service';

@Module({
  controllers: [TemplatesController],
  providers: [TemplatesService],
  exports: [TemplatesService],
})
export class TemplatesModule {}
```

- [ ] **Step 2: Create proxies module (same structure)**

Create `backend/src/modules/proxies/proxies.service.ts`, `proxies.controller.ts`, `proxies.module.ts` following the same pattern as templates.

- [ ] **Step 3: Create settings module**

Create `backend/src/modules/settings/settings.service.ts`:
```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async get(key: string) {
    const setting = await this.prisma.setting.findUnique({ where: { key } });
    return setting?.value;
  }

  async getAll() {
    return this.prisma.setting.findMany();
  }

  async update(key: string, value: any, description?: string) {
    return this.prisma.setting.upsert({
      where: { key },
      create: { key, value, description },
      update: { value, description },
    });
  }
}
```

Create controller and module following same pattern.

- [ ] **Step 4: Import all modules in AppModule**

- [ ] **Step 5: Test all endpoints**

- [ ] **Step 6: Commit**

```bash
git add backend/src/modules/{templates,proxies,settings}
git commit -m "feat: implement templates, proxies, and settings modules"
```

---

### Task 7: Setup BullMQ Queue System

**Files:**
- Create: `backend/src/queue/queue.module.ts`
- Create: `backend/src/queue/queue.service.ts`
- Create: `backend/src/queue/processors/facebook.processor.ts`
- Create: `backend/src/queue/processors/tiktok.processor.ts`

- [ ] **Step 1: Install BullMQ dependencies**

```bash
cd backend
npm install @nestjs/bullmq bullmq ioredis
```

- [ ] **Step 2: Create queue module**

Create `backend/src/queue/queue.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { QueueService } from './queue.service';
import { FacebookProcessor } from './processors/facebook.processor';
import { TikTokProcessor } from './processors/tiktok.processor';

@Module({
  imports: [
    BullModule.forRoot({
      connection: {
        host: 'localhost',
        port: 6379,
      },
    }),
    BullModule.registerQueue(
      { name: 'facebook' },
      { name: 'tiktok' },
    ),
  ],
  providers: [QueueService, FacebookProcessor, TikTokProcessor],
  exports: [QueueService],
})
export class QueueModule {}
```

- [ ] **Step 3: Create queue service**

Create `backend/src/queue/queue.service.ts`:
```typescript
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';

@Injectable()
export class QueueService {
  constructor(
    @InjectQueue('facebook') private facebookQueue: Queue,
    @InjectQueue('tiktok') private tiktokQueue: Queue,
  ) {}

  async addFacebookJob(jobData: any) {
    return this.facebookQueue.add('comment', jobData, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000,
      },
      removeOnComplete: 100,
      removeOnFail: 500,
    });
  }

  async addTikTokJob(jobData: any) {
    return this.tiktokQueue.add('comment', jobData, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000,
      },
    });
  }

  async pauseJob(jobId: string, platform: 'facebook' | 'tiktok') {
    const queue = platform === 'facebook' ? this.facebookQueue : this.tiktokQueue;
    const job = await queue.getJob(jobId);
    if (job) await job.pause();
  }

  async resumeJob(jobId: string, platform: 'facebook' | 'tiktok') {
    const queue = platform === 'facebook' ? this.facebookQueue : this.tiktokQueue;
    const job = await queue.getJob(jobId);
    if (job) await job.resume();
  }

  async cancelJob(jobId: string, platform: 'facebook' | 'tiktok') {
    const queue = platform === 'facebook' ? this.facebookQueue : this.tiktokQueue;
    const job = await queue.getJob(jobId);
    if (job) await job.remove();
  }
}
```

- [ ] **Step 4: Create placeholder processors**

Create `backend/src/queue/processors/facebook.processor.ts`:
```typescript
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable } from '@nestjs/common';

@Processor('facebook')
@Injectable()
export class FacebookProcessor extends WorkerHost {
  async process(job: Job) {
    console.log('[FacebookProcessor] Processing job:', job.id);
    // Will implement actual logic later
    return { success: true };
  }
}
```

Create `backend/src/queue/processors/tiktok.processor.ts` with same structure.

- [ ] **Step 5: Import QueueModule in AppModule**

- [ ] **Step 6: Test queue is working**

```bash
# Start backend
npm run start:dev
```

Expected: No errors, BullMQ connected to Redis

- [ ] **Step 7: Commit**

```bash
git add backend/src/queue
git commit -m "feat: setup BullMQ queue system with processors"
```

---

## Phase 3: Browser Automation & Workers

### Task 8: Implement Browser Service with Anti-Detection

**Files:**
- Create: `backend/src/common/browser/browser.service.ts`
- Create: `backend/src/common/browser/anti-detect.service.ts`
- Create: `backend/src/common/browser/browser.module.ts`

- [ ] **Step 1: Create anti-detect service**

Create `backend/src/common/browser/anti-detect.service.ts`:
```typescript
import { Injectable } from '@nestjs/common';

@Injectable()
export class AntiDetectService {
  private userAgents = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
  ];

  generateUserAgent(): string {
    return this.userAgents[Math.floor(Math.random() * this.userAgents.length)];
  }

  async injectAntiDetectScripts(context: any) {
    await context.addInitScript(() => {
      Object.defineProperty(navigator, 'webdriver', {
        get: () => false,
      });

      Object.defineProperty(navigator, 'plugins', {
        get: () => [
          { name: 'Chrome PDF Plugin' },
          { name: 'Chrome PDF Viewer' },
          { name: 'Native Client' },
        ],
      });

      Object.defineProperty(navigator, 'languages', {
        get: () => ['vi-VN', 'vi', 'en-US', 'en'],
      });

      const originalQuery = window.navigator.permissions.query;
      window.navigator.permissions.query = (parameters: any) =>
        parameters.name === 'notifications'
          ? Promise.resolve({ state: 'denied' } as any)
          : originalQuery(parameters);
    });
  }
}
```

- [ ] **Step 2: Create browser service**

Create `backend/src/common/browser/browser.service.ts`:
```typescript
import { Injectable } from '@nestjs/common';
import { chromium, Browser, BrowserContext } from 'playwright';
import { AntiDetectService } from './anti-detect.service';

@Injectable()
export class BrowserService {
  private browsers: Map<string, Browser> = new Map();

  constructor(private antiDetect: AntiDetectService) {}

  async createContext(account: any): Promise<BrowserContext> {
    let browser = this.browsers.get(account.id);

    if (!browser) {
      browser = await chromium.launch({
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-blink-features=AutomationControlled',
        ],
      });
      this.browsers.set(account.id, browser);
    }

    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      userAgent: this.antiDetect.generateUserAgent(),
      locale: 'vi-VN',
      timezoneId: 'Asia/Ho_Chi_Minh',
      
      storageState: {
        cookies: account.cookies,
        origins: [],
      },

      ...(account.proxy && {
        proxy: {
          server: `${account.proxy.host}:${account.proxy.port}`,
          username: account.proxy.username,
          password: account.proxy.password,
        },
      }),
    });

    await this.antiDetect.injectAntiDetectScripts(context);

    return context;
  }

  async closeContext(accountId: string) {
    const browser = this.browsers.get(accountId);
    if (browser) {
      await browser.close();
      this.browsers.delete(accountId);
    }
  }
}
```

- [ ] **Step 3: Create browser module**

Create `backend/src/common/browser/browser.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { BrowserService } from './browser.service';
import { AntiDetectService } from './anti-detect.service';

@Module({
  providers: [BrowserService, AntiDetectService],
  exports: [BrowserService],
})
export class BrowserModule {}
```

- [ ] **Step 4: Import BrowserModule in AppModule**

- [ ] **Step 5: Test browser service**

Create a simple test endpoint that launches a browser and takes a screenshot.

- [ ] **Step 6: Commit**

```bash
git add backend/src/common/browser
git commit -m "feat: implement browser service with anti-detection"
```

---

### Task 9: Implement Base Worker Class

**Files:**
- Create: `backend/src/workers/base.worker.ts`

- [ ] **Step 1: Create base worker with helper methods**

Create `backend/src/workers/base.worker.ts`:
```typescript
import { Injectable } from '@nestjs/common';
import { BrowserService } from '../common/browser/browser.service';
import { PrismaService } from '../common/database/prisma.service';

export interface WorkerResult {
  successCount: number;
  failureCount: number;
  logs: any[];
}

@Injectable()
export abstract class BaseWorker {
  constructor(
    protected browserService: BrowserService,
    protected prisma: PrismaService,
  ) {}

  protected async randomDelay(min: number, max: number) {
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;
    await new Promise((resolve) => setTimeout(resolve, delay * 1000));
  }

  protected async humanLikeTyping(page: any, selector: string, text: string) {
    await page.click(selector);
    await this.randomDelay(0.5, 1.5);
    for (const char of text) {
      await page.type(selector, char, { delay: Math.random() * 150 + 50 });
    }
  }

  protected async humanLikeScroll(page: any) {
    const scrollAmount = Math.floor(Math.random() * 500) + 300;
    await page.evaluate((amount) => {
      window.scrollBy({
        top: amount,
        behavior: 'smooth',
      });
    }, scrollAmount);
    await this.randomDelay(1, 3);
  }

  protected async randomMouseMovement(page: any) {
    const viewport = page.viewportSize();
    const x = Math.floor(Math.random() * viewport.width);
    const y = Math.floor(Math.random() * viewport.height);
    await page.mouse.move(x, y, { steps: Math.floor(Math.random() * 10) + 5 });
  }

  protected async checkForCaptcha(page: any): Promise<boolean> {
    const captchaSelectors = [
      'iframe[src*="recaptcha"]',
      'iframe[src*="hcaptcha"]',
      '[class*="captcha"]',
      '#captcha',
    ];

    for (const selector of captchaSelectors) {
      if (await page.$(selector)) {
        return true;
      }
    }

    return false;
  }

  protected async checkForBan(page: any): Promise<boolean> {
    const banKeywords = [
      'your account has been',
      'temporarily blocked',
      'restricted',
      'suspended',
      'violated',
      'community standards',
    ];

    const pageText = await page.textContent('body');
    return banKeywords.some((keyword) =>
      pageText.toLowerCase().includes(keyword),
    );
  }

  protected async logAction(
    jobId: string,
    action: string,
    success: boolean,
    details?: any,
  ) {
    await this.prisma.jobLog.create({
      data: {
        jobId,
        action,
        success,
        postUrl: details?.postUrl,
        comment: details?.comment,
        result: details?.result ? JSON.stringify(details.result) : null,
        error: details?.error,
      },
    });
  }

  abstract run(account: any, config: any): Promise<WorkerResult>;
}
```

- [ ] **Step 2: Commit**

```bash
git add backend/src/workers/base.worker.ts
git commit -m "feat: implement base worker class with helper methods"
```

---

### Task 10: Implement Facebook Worker (Template-Based Only)

**Files:**
- Create: `backend/src/workers/facebook.worker.ts`

- [ ] **Step 1: Implement Facebook worker with template-based comments**

Create `backend/src/workers/facebook.worker.ts`:
```typescript
import { Injectable } from '@nestjs/common';
import { BaseWorker, WorkerResult } from './base.worker';
import { BrowserContext, Page } from 'playwright';

@Injectable()
export class FacebookWorker extends BaseWorker {
  async run(account: any, config: any): Promise<WorkerResult> {
    const result: WorkerResult = {
      successCount: 0,
      failureCount: 0,
      logs: [],
    };

    let context: BrowserContext | null = null;

    try {
      context = await this.browserService.createContext(account);
      const page = await context.newPage();

      await page.goto('https://www.facebook.com');
      await this.randomDelay(2, 4);

      const isLoggedIn = await this.checkLoginStatus(page);
      if (!isLoggedIn) {
        throw new Error('Account not logged in - cookies expired');
      }

      if (await this.checkForCaptcha(page)) {
        throw new Error('Captcha detected');
      }

      if (await this.checkForBan(page)) {
        throw new Error('Account is banned');
      }

      if (config.type === 'FACEBOOK_GROUP') {
        await this.processGroupPosts(page, account, config, result);
      }

      return result;
    } catch (error) {
      console.error('[FacebookWorker] Error:', error);
      throw error;
    } finally {
      if (context) {
        await context.close();
      }
    }
  }

  private async checkLoginStatus(page: Page): Promise<boolean> {
    try {
      const loggedIn = await page.$('[aria-label*="Profile"]');
      return !!loggedIn;
    } catch {
      return false;
    }
  }

  private async processGroupPosts(
    page: Page,
    account: any,
    config: any,
    result: WorkerResult,
  ) {
    const { targetUrl, maxComments = 10 } = config;

    await page.goto(targetUrl);
    await this.randomDelay(3, 5);
    await this.humanLikeScroll(page);
    await this.randomDelay(2, 3);

    const posts = await page.$$('[role="article"]');
    let commented = 0;

    for (const post of posts.slice(0, maxComments)) {
      try {
        const comment = await this.generateComment(config);
        await this.postComment(page, post, comment);
        commented++;

        await this.logAction(config.jobId, 'comment_posted', true, { comment });
        result.successCount++;

        const delayMin = config.delayMin || 120;
        const delayMax = config.delayMax || 300;
        await this.randomDelay(delayMin, delayMax);

        if (Math.random() > 0.7) {
          await this.randomMouseMovement(page);
          await this.humanLikeScroll(page);
        }
      } catch (error) {
        result.failureCount++;
        await this.logAction(config.jobId, 'comment_failed', false, {
          error: error.message,
        });
      }
    }

    await this.prisma.account.update({
      where: { id: account.id },
      data: {
        commentedToday: { increment: commented },
        lastCommentAt: new Date(),
        lastUsedAt: new Date(),
      },
    });
  }

  private async postComment(page: Page, post: any, comment: string) {
    const commentBox = await post.$('[aria-label*="Comment"]');
    if (!commentBox) throw new Error('Comment box not found');

    await post.scrollIntoViewIfNeeded();
    await this.randomDelay(1, 2);
    await commentBox.click();
    await this.randomDelay(0.5, 1.5);
    await this.humanLikeTyping(page, '[contenteditable="true"]', comment);
    await this.randomDelay(1, 2);

    const submitButton = await post.$('[aria-label*="Post"]');
    if (!submitButton) throw new Error('Submit button not found');

    await submitButton.click();
    await this.randomDelay(2, 3);
  }

  private async generateComment(config: any): Promise<string> {
    const templates = await this.prisma.template.findMany({
      where: {
        id: { in: config.templateIds },
        isActive: true,
      },
    });

    if (templates.length === 0) {
      throw new Error('No templates available');
    }

    const template = templates[Math.floor(Math.random() * templates.length)];
    let comment = template.content;

    if (template.variables) {
      const vars = template.variables as any;
      for (const [key, values] of Object.entries(vars)) {
        if (Array.isArray(values)) {
          const value = values[Math.floor(Math.random() * values.length)];
          comment = comment.replace(`{{${key}}}`, value);
        }
      }
    }

    return comment;
  }
}
```

- [ ] **Step 2: Register FacebookWorker as provider**

Create `backend/src/workers/workers.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { BrowserModule } from '../common/browser/browser.module';
import { FacebookWorker } from './facebook.worker';

@Module({
  imports: [BrowserModule],
  providers: [FacebookWorker],
  exports: [FacebookWorker],
})
export class WorkersModule {}
```

- [ ] **Step 3: Import WorkersModule in QueueModule**

- [ ] **Step 4: Update Facebook processor to use worker**

Modify `backend/src/queue/processors/facebook.processor.ts`:
```typescript
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable } from '@nestjs/common';
import { FacebookWorker } from '../../workers/facebook.worker';
import { PrismaService } from '../../common/database/prisma.service';

@Processor('facebook')
@Injectable()
export class FacebookProcessor extends WorkerHost {
  constructor(
    private prisma: PrismaService,
    private facebookWorker: FacebookWorker,
  ) {
    super();
  }

  async process(job: Job) {
    const { jobId, accountId, config } = job.data;

    await this.prisma.job.update({
      where: { id: jobId },
      data: { 
        status: 'RUNNING', 
        startedAt: new Date() 
      },
    });

    try {
      const account = await this.prisma.account.findUnique({
        where: { id: accountId },
        include: { proxy: true },
      });

      if (!account) throw new Error('Account not found');

      const result = await this.facebookWorker.run(account, config);

      await this.prisma.job.update({
        where: { id: jobId },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
          successCount: result.successCount,
          failureCount: result.failureCount,
          progress: 100,
        },
      });

      return result;
    } catch (error) {
      await this.prisma.job.update({
        where: { id: jobId },
        data: {
          status: 'FAILED',
          completedAt: new Date(),
          errorMessage: error.message,
        },
      });

      throw error;
    }
  }
}
```

- [ ] **Step 5: Commit**

```bash
git add backend/src/workers
git commit -m "feat: implement Facebook worker with template-based comments"
```

---

## Phase 4: Jobs Module & Integration

### Task 11: Implement Jobs Module with Queue Integration

**Files:**
- Create: `backend/src/modules/jobs/jobs.module.ts`
- Create: `backend/src/modules/jobs/jobs.controller.ts`
- Create: `backend/src/modules/jobs/jobs.service.ts`
- Create: `backend/src/modules/jobs/dto/create-job.dto.ts`

- [ ] **Step 1: Create job DTO**

Create `backend/src/modules/jobs/dto/create-job.dto.ts`:
```typescript
export class CreateJobDto {
  accountId: string;
  type: 'FACEBOOK_GROUP' | 'FACEBOOK_VIRAL' | 'TIKTOK_HASHTAG' | 'TIKTOK_VIRAL';
  targetUrl?: string;
  targetId?: string;
  useAI?: boolean;
  templateIds?: string[];
  aiPrompt?: string;
  scheduledFor?: Date;
  config: {
    delayMin?: number;
    delayMax?: number;
    maxComments?: number;
    filters?: any;
  };
}
```

- [ ] **Step 2: Implement jobs service**

Create `backend/src/modules/jobs/jobs.service.ts`:
```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';
import { QueueService } from '../../queue/queue.service';
import { CreateJobDto } from './dto/create-job.dto';

@Injectable()
export class JobsService {
  constructor(
    private prisma: PrismaService,
    private queue: QueueService,
  ) {}

  async create(createJobDto: CreateJobDto) {
    const account = await this.prisma.account.findUnique({
      where: { id: createJobDto.accountId },
    });

    if (!account) throw new Error('Account not found');
    if (account.status !== 'ACTIVE') throw new Error('Account is not active');

    const job = await this.prisma.job.create({
      data: {
        accountId: createJobDto.accountId,
        type: createJobDto.type,
        targetUrl: createJobDto.targetUrl,
        useAI: createJobDto.useAI || false,
        templateIds: createJobDto.templateIds || [],
        aiPrompt: createJobDto.aiPrompt,
        config: createJobDto.config,
        scheduledFor: createJobDto.scheduledFor || new Date(),
      },
    });

    const platform = account.platform.toLowerCase();
    if (platform === 'facebook') {
      await this.queue.addFacebookJob({
        jobId: job.id,
        accountId: account.id,
        config: { ...createJobDto.config, type: createJobDto.type, jobId: job.id },
      });
    }

    return job;
  }

  async findAll(filters?: any) {
    return this.prisma.job.findMany({
      where: filters,
      include: {
        account: { select: { username: true, platform: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.job.findUnique({
      where: { id },
      include: {
        account: true,
        logs: { orderBy: { timestamp: 'desc' }, take: 50 },
      },
    });
  }

  async pause(id: string) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      include: { account: true },
    });

    if (!job) throw new Error('Job not found');

    await this.queue.pauseJob(id, job.account.platform.toLowerCase() as any);

    return this.prisma.job.update({
      where: { id },
      data: { status: 'PAUSED' },
    });
  }

  async resume(id: string) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      include: { account: true },
    });

    if (!job) throw new Error('Job not found');

    await this.queue.resumeJob(id, job.account.platform.toLowerCase() as any);

    return this.prisma.job.update({
      where: { id },
      data: { status: 'RUNNING' },
    });
  }

  async cancel(id: string) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      include: { account: true },
    });

    if (!job) throw new Error('Job not found');

    await this.queue.cancelJob(id, job.account.platform.toLowerCase() as any);

    return this.prisma.job.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });
  }
}
```

- [ ] **Step 3: Implement jobs controller**

Create `backend/src/modules/jobs/jobs.controller.ts`:
```typescript
import { Controller, Get, Post, Patch, Delete, Body, Param, Query } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { CreateJobDto } from './dto/create-job.dto';

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Post()
  create(@Body() createJobDto: CreateJobDto) {
    return this.jobsService.create(createJobDto);
  }

  @Get()
  findAll(@Query() filters?: any) {
    return this.jobsService.findAll(filters);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.jobsService.findOne(id);
  }

  @Patch(':id/pause')
  pause(@Param('id') id: string) {
    return this.jobsService.pause(id);
  }

  @Patch(':id/resume')
  resume(@Param('id') id: string) {
    return this.jobsService.resume(id);
  }

  @Delete(':id')
  cancel(@Param('id') id: string) {
    return this.jobsService.cancel(id);
  }
}
```

- [ ] **Step 4: Create jobs module**

Create `backend/src/modules/jobs/jobs.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { JobsController } from './jobs.controller';
import { JobsService } from './jobs.service';
import { QueueModule } from '../../queue/queue.module';

@Module({
  imports: [QueueModule],
  controllers: [JobsController],
  providers: [JobsService],
})
export class JobsModule {}
```

- [ ] **Step 5: Import JobsModule in AppModule**

- [ ] **Step 6: Test job creation and execution**

```bash
# Create a test template first via POST /api/templates
# Then create a job
curl -X POST http://localhost:3000/api/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "accountId": "<account-id>",
    "type": "FACEBOOK_GROUP",
    "targetUrl": "https://facebook.com/groups/test",
    "templateIds": ["<template-id>"],
    "config": {
      "maxComments": 2,
      "delayMin": 5,
      "delayMax": 10
    }
  }'
```

Expected: Job created and queued, worker processes it

- [ ] **Step 7: Commit**

```bash
git add backend/src/modules/jobs
git commit -m "feat: implement jobs module with queue integration"
```

---

## Phase 5: Monitoring & Dashboard Backend

### Task 12: Implement Dashboard Stats & Health Check

**Files:**
- Create: `backend/src/modules/dashboard/dashboard.module.ts`
- Create: `backend/src/modules/dashboard/dashboard.controller.ts`
- Create: `backend/src/modules/dashboard/dashboard.service.ts`
- Create: `backend/src/modules/health/health.controller.ts`

- [ ] **Step 1: Implement dashboard service**

Create `backend/src/modules/dashboard/dashboard.service.ts`:
```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const [accounts, jobs, todayLogs] = await Promise.all([
      this.prisma.account.findMany(),
      this.prisma.job.findMany(),
      this.prisma.jobLog.findMany({
        where: {
          timestamp: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
    ]);

    const activeAccounts = accounts.filter((a) => a.status === 'ACTIVE').length;
    const runningJobs = jobs.filter((j) => j.status === 'RUNNING').length;

    const successToday = todayLogs.filter((l) => l.success).length;
    const failedToday = todayLogs.filter((l) => !l.success).length;
    const successRate = Math.round(
      (successToday / (successToday + failedToday)) * 100,
    );

    return {
      activeAccounts,
      totalAccounts: accounts.length,
      runningJobs,
      totalJobs: jobs.length,
      commentsToday: successToday,
      failedToday,
      successRate: isNaN(successRate) ? 0 : successRate,
    };
  }

  async getRecentActivity() {
    const logs = await this.prisma.jobLog.findMany({
      take: 20,
      orderBy: { timestamp: 'desc' },
      include: {
        job: {
          include: {
            account: { select: { username: true, platform: true } },
          },
        },
      },
    });

    return logs.map((log) => ({
      id: log.id,
      action: log.action,
      success: log.success,
      account: log.job.account.username,
      platform: log.job.account.platform,
      timestamp: log.timestamp,
    }));
  }
}
```

- [ ] **Step 2: Implement dashboard controller**

Create `backend/src/modules/dashboard/dashboard.controller.ts`:
```typescript
import { Controller, Get } from '@nestjs/common';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly service: DashboardService) {}

  @Get('stats')
  getStats() {
    return this.service.getStats();
  }

  @Get('recent')
  getRecentActivity() {
    return this.service.getRecentActivity();
  }
}
```

- [ ] **Step 3: Create dashboard module and import in AppModule**

- [ ] **Step 4: Implement health check controller**

Create `backend/src/modules/health/health.controller.ts`:
```typescript
import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';

@Controller('health')
export class HealthController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async check() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return {
        status: 'ok',
        timestamp: new Date().toISOString(),
        database: 'healthy',
      };
    } catch (error) {
      return {
        status: 'error',
        timestamp: new Date().toISOString(),
        database: 'unhealthy',
        error: error.message,
      };
    }
  }
}
```

- [ ] **Step 5: Test endpoints**

```bash
curl http://localhost:3000/api/dashboard/stats
curl http://localhost:3000/api/dashboard/recent
curl http://localhost:3000/api/health
```

Expected: All return valid JSON responses

- [ ] **Step 6: Commit**

```bash
git add backend/src/modules/{dashboard,health}
git commit -m "feat: implement dashboard stats and health check endpoints"
```

---

## Phase 6: Frontend Implementation

### Task 13: Setup Frontend Routing with TanStack Router

**Files:**
- Create: `frontend/src/routes/__root.tsx`
- Create: `frontend/src/routes/index.tsx`
- Create: `frontend/src/routes/dashboard.tsx`
- Create: `frontend/src/routes/accounts.tsx`
- Create: `frontend/src/routes/jobs.tsx`
- Create: `frontend/src/routes/templates.tsx`
- Create: `frontend/src/routes/settings.tsx`
- Create: `frontend/src/components/layout/Layout.tsx`
- Create: `frontend/src/components/layout/Sidebar.tsx`

- [ ] **Step 1: Create root route with layout**

Create `frontend/src/routes/__root.tsx`:
```typescript
import { createRootRoute, Outlet } from '@tanstack/react-router';
import { Layout } from '../components/layout/Layout';

export const Route = createRootRoute({
  component: () => (
    <Layout>
      <Outlet />
    </Layout>
  ),
});
```

- [ ] **Step 2: Create index route (redirect)**

Create `frontend/src/routes/index.tsx`:
```typescript
import { createFileRoute, Navigate } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: () => <Navigate to="/dashboard" />,
});
```

- [ ] **Step 3: Create dashboard route**

Create `frontend/src/routes/dashboard.tsx`:
```typescript
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
});

function DashboardPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <p className="text-muted-foreground">Overview stats will go here</p>
    </div>
  );
}
```

- [ ] **Step 4: Create placeholder routes for other pages**

Create `frontend/src/routes/accounts.tsx`, `jobs.tsx`, `templates.tsx`, `settings.tsx` with similar structure.

- [ ] **Step 5: Create layout component**

Create `frontend/src/components/layout/Layout.tsx`:
```typescript
import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';

export const Layout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-background p-8">
        {children}
      </main>
    </div>
  );
};
```

- [ ] **Step 6: Create sidebar component**

Create `frontend/src/components/layout/Sidebar.tsx`:
```typescript
import { Link } from '@tanstack/react-router';

export const Sidebar = () => {
  const links = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/accounts', label: 'Accounts' },
    { to: '/jobs', label: 'Jobs' },
    { to: '/templates', label: 'Templates' },
    { to: '/settings', label: 'Settings' },
  ];

  return (
    <aside className="w-64 border-r bg-card p-4">
      <h2 className="text-2xl font-bold mb-6">Seeding Tool</h2>
      <nav className="space-y-2">
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="block px-4 py-2 rounded-lg hover:bg-accent"
            activeProps={{ className: 'bg-accent' }}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
};
```

- [ ] **Step 7: Setup main.tsx with router**

Modify `frontend/src/main.tsx`:
```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { routeTree } from './routeTree.gen';
import './index.css';

const queryClient = new QueryClient();

const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </React.StrictMode>
);
```

- [ ] **Step 8: Test frontend routes**

Run: `npm run dev`
Navigate to http://localhost:5173
Expected: Can navigate between routes, sidebar highlights active route

- [ ] **Step 9: Commit**

```bash
git add frontend/src/routes frontend/src/components/layout frontend/src/main.tsx
git commit -m "feat: setup TanStack Router with layout and navigation"
```

---

### Task 14: Implement API Service Layer

**Files:**
- Create: `frontend/src/services/api.ts`
- Create: `frontend/src/types/index.ts`

- [ ] **Step 1: Create TypeScript types**

Create `frontend/src/types/index.ts`:
```typescript
export type Platform = 'FACEBOOK' | 'TIKTOK';
export type AccountStatus = 'ACTIVE' | 'PAUSED' | 'BANNED' | 'WARNING';
export type JobStatus = 'PENDING' | 'RUNNING' | 'PAUSED' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
export type JobType = 'FACEBOOK_GROUP' | 'FACEBOOK_VIRAL' | 'TIKTOK_HASHTAG' | 'TIKTOK_VIRAL';

export interface Account {
  id: string;
  platform: Platform;
  username: string;
  displayName?: string;
  status: AccountStatus;
  health: number;
  dailyLimit: number;
  commentedToday: number;
  lastCommentAt?: string;
  createdAt: string;
  updatedAt: string;
  lastUsedAt?: string;
  proxy?: Proxy;
}

export interface Proxy {
  id: string;
  host: string;
  port: number;
  username?: string;
  status: string;
  country?: string;
}

export interface Job {
  id: string;
  type: JobType;
  status: JobStatus;
  progress: number;
  targetUrl?: string;
  successCount: number;
  failureCount: number;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  account: {
    username: string;
    platform: Platform;
  };
}

export interface Template {
  id: string;
  name: string;
  content: string;
  variables?: any;
  isActive: boolean;
  platform?: Platform;
  useCount: number;
  createdAt: string;
}

export interface DashboardStats {
  activeAccounts: number;
  totalAccounts: number;
  runningJobs: number;
  totalJobs: number;
  commentsToday: number;
  failedToday: number;
  successRate: number;
}
```

- [ ] **Step 2: Create API service**

Create `frontend/src/services/api.ts`:
```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('[API Error]', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const accountsApi = {
  getAll: () => api.get('/accounts'),
  getOne: (id: string) => api.get(`/accounts/${id}`),
  create: (data: any) => api.post('/accounts', data),
  update: (id: string, data: any) => api.patch(`/accounts/${id}`, data),
  delete: (id: string) => api.delete(`/accounts/${id}`),
  pause: (id: string) => api.patch(`/accounts/${id}/pause`),
};

export const jobsApi = {
  getAll: (filters?: any) => api.get('/jobs', { params: filters }),
  getOne: (id: string) => api.get(`/jobs/${id}`),
  create: (data: any) => api.post('/jobs', data),
  pause: (id: string) => api.patch(`/jobs/${id}/pause`),
  resume: (id: string) => api.patch(`/jobs/${id}/resume`),
  cancel: (id: string) => api.delete(`/jobs/${id}`),
};

export const templatesApi = {
  getAll: () => api.get('/templates'),
  create: (data: any) => api.post('/templates', data),
  update: (id: string, data: any) => api.patch(`/templates/${id}`, data),
  delete: (id: string) => api.delete(`/templates/${id}`),
};

export const proxiesApi = {
  getAll: () => api.get('/proxies'),
  create: (data: any) => api.post('/proxies', data),
  update: (id: string, data: any) => api.patch(`/proxies/${id}`, data),
  delete: (id: string) => api.delete(`/proxies/${id}`),
};

export const settingsApi = {
  getAll: () => api.get('/settings'),
  update: (key: string, value: any) => api.patch(`/settings/${key}`, { value }),
};

export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats'),
  getRecent: () => api.get('/dashboard/recent'),
};

export default api;
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/services frontend/src/types
git commit -m "feat: implement API service layer with TypeScript types"
```

---

### Task 15: Implement Dashboard Page with Stats

**Files:**
- Modify: `frontend/src/routes/dashboard.tsx`
- Create: `frontend/src/components/ui/card.tsx` (shadcn)

- [ ] **Step 1: Install shadcn card component**

```bash
cd frontend
npx shadcn-ui@latest add card
```

- [ ] **Step 2: Implement dashboard page with stats**

Modify `frontend/src/routes/dashboard.tsx`:
```typescript
import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Activity, Users, CheckCircle, XCircle } from 'lucide-react';

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
});

function DashboardPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const res = await dashboardApi.getStats();
      return res.data;
    },
    refetchInterval: 10000,
  });

  const { data: recentActivity } = useQuery({
    queryKey: ['dashboard-recent'],
    queryFn: async () => {
      const res = await dashboardApi.getRecent();
      return res.data;
    },
    refetchInterval: 5000,
  });

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Accounts</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.activeAccounts || 0}</div>
            <p className="text-xs text-muted-foreground">
              {stats?.totalAccounts || 0} total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Running Jobs</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.runningJobs || 0}</div>
            <p className="text-xs text-muted-foreground">
              {stats?.totalJobs || 0} total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Comments Today</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats?.commentsToday || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats?.successRate || 0}% success rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Failed Today</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {stats?.failedToday || 0}
            </div>
            <p className="text-xs text-muted-foreground">Requires attention</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentActivity?.map((activity: any) => (
              <div
                key={activity.id}
                className="flex items-center justify-between border-b pb-2"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`h-2 w-2 rounded-full ${
                      activity.success ? 'bg-green-500' : 'bg-red-500'
                    }`}
                  />
                  <div>
                    <p className="text-sm font-medium">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">
                      {activity.account} • {activity.platform}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(activity.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
```

- [ ] **Step 3: Install lucide-react for icons**

```bash
npm install lucide-react
```

- [ ] **Step 4: Test dashboard page**

Run: `npm run dev`
Navigate to http://localhost:5173/dashboard
Expected: Stats cards display with data from backend

- [ ] **Step 5: Commit**

```bash
git add frontend/src/routes/dashboard.tsx
git commit -m "feat: implement dashboard page with stats cards and activity feed"
```

---

### Task 16: Implement Accounts Page

**Files:**
- Modify: `frontend/src/routes/accounts.tsx`
- Create: `frontend/src/hooks/useAccounts.ts`
- Create: `frontend/src/components/ui/table.tsx` (shadcn)
- Create: `frontend/src/components/ui/badge.tsx` (shadcn)
- Create: `frontend/src/components/ui/button.tsx` (shadcn)

- [ ] **Step 1: Install shadcn components**

```bash
npx shadcn-ui@latest add table badge button dialog
npm install sonner
```

- [ ] **Step 2: Create useAccounts hook**

Create `frontend/src/hooks/useAccounts.ts`:
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { accountsApi } from '../services/api';
import { toast } from 'sonner';

export const useAccounts = () => {
  const queryClient = useQueryClient();

  const { data: accounts, isLoading } = useQuery({
    queryKey: ['accounts'],
    queryFn: async () => {
      const res = await accountsApi.getAll();
      return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: accountsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      toast.success('Account created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create account');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: accountsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      toast.success('Account deleted successfully');
    },
  });

  const pauseMutation = useMutation({
    mutationFn: accountsApi.pause,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      toast.success('Account paused');
    },
  });

  return {
    accounts,
    isLoading,
    createAccount: createMutation.mutate,
    deleteAccount: deleteMutation.mutate,
    pauseAccount: pauseMutation.mutate,
  };
};
```

- [ ] **Step 3: Implement accounts page**

Modify `frontend/src/routes/accounts.tsx`:
```typescript
import { createFileRoute } from '@tanstack/react-router';
import { useAccounts } from '../hooks/useAccounts';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { Pause, Trash2 } from 'lucide-react';
import type { Account } from '../types';

export const Route = createFileRoute('/accounts')({
  component: AccountsPage,
});

function AccountsPage() {
  const { accounts, isLoading, deleteAccount, pauseAccount } = useAccounts();

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      ACTIVE: 'bg-green-500',
      PAUSED: 'bg-yellow-500',
      BANNED: 'bg-red-500',
      WARNING: 'bg-orange-500',
    };
    return (
      <Badge className={variants[status] || 'bg-gray-500'}>
        {status}
      </Badge>
    );
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Accounts</h1>
        <Button>Add Account</Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Platform</TableHead>
            <TableHead>Username</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Health</TableHead>
            <TableHead>Comments Today</TableHead>
            <TableHead>Last Used</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {accounts?.map((account: Account) => (
            <TableRow key={account.id}>
              <TableCell className="font-medium">{account.platform}</TableCell>
              <TableCell>{account.username}</TableCell>
              <TableCell>{getStatusBadge(account.status)}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-20 rounded-full bg-gray-200">
                    <div
                      className="h-full rounded-full bg-green-500"
                      style={{ width: `${account.health}%` }}
                    />
                  </div>
                  <span className="text-xs">{account.health}%</span>
                </div>
              </TableCell>
              <TableCell>
                {account.commentedToday} / {account.dailyLimit}
              </TableCell>
              <TableCell>
                {account.lastUsedAt
                  ? new Date(account.lastUsedAt).toLocaleString()
                  : 'Never'}
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => pauseAccount(account.id)}
                  >
                    <Pause className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => deleteAccount(account.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
```

- [ ] **Step 4: Add Toaster to main app**

Modify `frontend/src/main.tsx` to add:
```typescript
import { Toaster } from 'sonner';

// Inside render
<>
  <RouterProvider router={router} />
  <Toaster position="top-right" />
</>
```

- [ ] **Step 5: Test accounts page**

Expected: Accounts table displays, pause/delete buttons work

- [ ] **Step 6: Commit**

```bash
git add frontend/src/routes/accounts.tsx frontend/src/hooks/useAccounts.ts
git commit -m "feat: implement accounts page with table and actions"
```

---

## Phase 7: Final Integration & Testing

### Task 17: Seed Database with Test Data

**Files:**
- Create: `backend/prisma/seed.ts`

- [ ] **Step 1: Create seed script**

Create `backend/prisma/seed.ts`:
```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create default settings
  await prisma.setting.upsert({
    where: { key: 'openrouter_api_key' },
    create: {
      key: 'openrouter_api_key',
      value: '',
      description: 'OpenRouter API key for AI generation',
    },
    update: {},
  });

  await prisma.setting.upsert({
    where: { key: 'telegram_bot_token' },
    create: {
      key: 'telegram_bot_token',
      value: '',
      description: 'Telegram bot token for notifications',
    },
    update: {},
  });

  await prisma.setting.upsert({
    where: { key: 'telegram_chat_id' },
    create: {
      key: 'telegram_chat_id',
      value: '',
      description: 'Telegram chat ID for alerts',
    },
    update: {},
  });

  await prisma.setting.upsert({
    where: { key: 'default_delay_min' },
    create: {
      key: 'default_delay_min',
      value: 120,
      description: 'Minimum delay between comments (seconds)',
    },
    update: {},
  });

  await prisma.setting.upsert({
    where: { key: 'default_delay_max' },
    create: {
      key: 'default_delay_max',
      value: 300,
      description: 'Maximum delay between comments (seconds)',
    },
    update: {},
  });

  // Create test templates
  await prisma.template.create({
    data: {
      name: 'Friendly Greeting',
      content: 'Hay quá! {{emoji}}',
      variables: {
        emoji: ['😊', '👍', '🔥', '❤️', '👏'],
      },
      isActive: true,
      platform: 'FACEBOOK',
    },
  });

  await prisma.template.create({
    data: {
      name: 'Question',
      content: 'Bạn nghĩ sao về {{topic}}?',
      variables: {
        topic: ['điều này', 'vấn đề', 'ý tưởng'],
      },
      isActive: true,
    },
  });

  console.log('Database seeded successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

- [ ] **Step 2: Add seed script to package.json**

Modify `backend/package.json`:
```json
{
  "prisma": {
    "seed": "ts-node prisma/seed.ts"
  },
  "scripts": {
    "seed": "npx prisma db seed"
  }
}
```

- [ ] **Step 3: Install ts-node**

```bash
cd backend
npm install -D ts-node
```

- [ ] **Step 4: Run seed**

```bash
npm run seed
```

Expected: Settings and templates created in database

- [ ] **Step 5: Commit**

```bash
git add backend/prisma/seed.ts
git commit -m "feat: add database seed script with default data"
```

---

### Task 18: Create README with Setup Instructions

**Files:**
- Create: `README.md`

- [ ] **Step 1: Create comprehensive README**

Create `README.md`:
```markdown
# Facebook & TikTok Seeding Tool

Internal automation tool for posting comments on Facebook groups and TikTok videos.

## ⚠️ Legal Notice

This tool automates interactions on platforms that prohibit automation. Use at your own risk. Account bans and legal consequences are possible.

## Features

- ✅ Multi-platform support (Facebook & TikTok)
- ✅ Template-based & AI-powered comments
- ✅ Anti-detection techniques
- ✅ Real-time monitoring dashboard
- ✅ Multiple account management
- ✅ Proxy rotation support
- ✅ Rate limiting & health monitoring
- ✅ Telegram alerts

## Tech Stack

**Backend:** NestJS, Prisma, PostgreSQL, BullMQ, Redis, Playwright
**Frontend:** React, Vite, TanStack Router, TailwindCSS, shadcn/ui

## Setup

### Prerequisites

- Node.js 20+
- Docker & Docker Compose
- Git

### Installation

1. Clone the repository
\`\`\`bash
git clone <repo-url>
cd seeding-tool
\`\`\`

2. Start infrastructure
\`\`\`bash
docker-compose up -d
\`\`\`

3. Setup backend
\`\`\`bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database URL
npx prisma migrate dev
npm run seed
npm run start:dev
\`\`\`

4. Setup frontend
\`\`\`bash
cd frontend
npm install
cp .env.example .env
# Edit .env with API URL
npm run dev
\`\`\`

5. Access the application
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000/api
- Health Check: http://localhost:3000/api/health

## Usage

### 1. Add Accounts

Navigate to Accounts page and add Facebook/TikTok accounts with cookies.

### 2. Create Templates

Go to Templates page and create comment templates with variables.

### 3. Create Jobs

Navigate to Jobs page and create a new job:
- Select account
- Choose job type (Facebook Group, TikTok Hashtag, etc.)
- Configure templates or AI settings
- Set rate limits and delays

### 4. Monitor

Dashboard shows real-time stats and recent activity.

## Configuration

Edit settings in the Settings page:
- OpenRouter API key (for AI comments)
- Telegram bot credentials (for alerts)
- Default delays and limits

## Development

\`\`\`bash
# Run backend in development
cd backend
npm run start:dev

# Run frontend in development
cd frontend
npm run dev

# Run database migrations
cd backend
npx prisma migrate dev

# Access Prisma Studio
npx prisma studio
\`\`\`

## Project Structure

\`\`\`
.
├── backend/          # NestJS backend
│   ├── src/
│   │   ├── modules/  # Feature modules
│   │   ├── queue/    # BullMQ queues
│   │   ├── workers/  # Automation workers
│   │   └── common/   # Shared services
│   └── prisma/       # Database schema
│
├── frontend/         # React frontend
│   ├── src/
│   │   ├── routes/   # TanStack Router pages
│   │   ├── components/ # UI components
│   │   ├── hooks/    # Custom hooks
│   │   └── services/ # API client
│
└── docker-compose.yml
\`\`\`

## Troubleshooting

### Backend won't start
- Check Docker containers are running: `docker-compose ps`
- Verify database migrations: `npx prisma migrate status`
- Check logs: `docker-compose logs`

### Jobs not processing
- Check Redis connection
- Verify BullMQ queues in Redis: `redis-cli`
- Check worker logs in terminal

### Frontend not connecting to backend
- Verify VITE_API_URL in frontend/.env
- Check backend is running on correct port
- Verify CORS settings in backend/src/main.ts

## License

Internal use only.
\`\`\`

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: add comprehensive README with setup instructions"
```

---

### Task 19: End-to-End Test

- [ ] **Step 1: Verify all services are running**

```bash
# Check Docker containers
docker-compose ps

# Check backend
curl http://localhost:3000/api/health

# Check frontend
curl http://localhost:5173
```

Expected: All services healthy

- [ ] **Step 2: Create test account via API**

```bash
curl -X POST http://localhost:3000/api/accounts \
  -H "Content-Type: application/json" \
  -d '{
    "platform": "FACEBOOK",
    "username": "test_user",
    "displayName": "Test User",
    "cookies": {},
    "dailyLimit": 10
  }'
```

Expected: Account created, returns account object

- [ ] **Step 3: Verify account appears in frontend**

Navigate to http://localhost:5173/accounts
Expected: Test account visible in table

- [ ] **Step 4: Create test job**

```bash
curl -X POST http://localhost:3000/api/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "accountId": "<account-id>",
    "type": "FACEBOOK_GROUP",
    "targetUrl": "https://facebook.com/groups/test",
    "templateIds": ["<template-id>"],
    "config": {
      "maxComments": 1,
      "delayMin": 5,
      "delayMax": 10
    }
  }'
```

Expected: Job created and queued

- [ ] **Step 5: Monitor job execution**

Check:
- Dashboard stats update
- Job status changes from PENDING → RUNNING → COMPLETED/FAILED
- Recent activity shows job logs

- [ ] **Step 6: Document any issues found**

- [ ] **Step 7: Final commit**

```bash
git add .
git commit -m "test: verify end-to-end functionality"
```

---

## Phase 8: Operator UI Completion (Parser 8)

**Purpose:** Close the gap left after Phase 6–7: the backend and API client already support accounts (create), jobs, templates, and settings, but the UI still used placeholders (“later iteration / later phase”). Phase 8 implements **operator-facing screens** so workflows match the README and end-to-end tests can be run from the browser without relying only on Swagger or `curl`.

**Prerequisites:** Phase 7 complete (seed, README, E2E smoke). `VITE_API_URL` points at `/api`.

**Non-goals (defer):** Proxies management UI (optional follow-up), visual job scheduler, TikTok/Facebook-specific wizards beyond fields required by existing DTOs.

### Task 20: Add Account — create flow (Accounts page)

**Files (typical):**
- Modify: `frontend/src/routes/accounts.tsx`
- Add: `frontend/src/components/accounts/AddAccountDialog.tsx` (or inline in route)
- Extend: `frontend/src/hooks/useAccounts.ts` — `createAccount` mutation calling `accountsApi.create`, invalidate `accounts`

- [ ] **Step 1:** Add Zod schema aligned with `CreateAccountDto`: `platform`, `username`, optional `displayName`, `cookies` (JSON object — textarea parsed with `JSON.parse` + friendly error), optional `proxyId`, optional `dailyLimit`.

- [ ] **Step 2:** Dialog with React Hook Form + shadcn `Dialog`, `Input`, `Select` (platform), primary submit → `POST /api/accounts`.

- [ ] **Step 3:** Replace `toast.info('... later iteration')` with opening the dialog; on success: toast + close + list refresh.

- [ ] **Step 4:** `npm run build` in `frontend`; manual: create account from UI, row appears in table.

---

### Task 21: Jobs page — list, create, lifecycle actions

**Files (typical):**
- Modify: `frontend/src/routes/jobs.tsx`
- Add: `frontend/src/hooks/useJobs.ts` (query `jobsApi.getAll`, mutations pause/resume/cancel)
- Optional: `frontend/src/components/jobs/CreateJobDialog.tsx`

- [ ] **Step 1:** Table or card list: type, status, progress, target, account summary, timestamps; loading and empty states.

- [ ] **Step 2:** Create job form matching `CreateJobDto`: `accountId` (select from `accountsApi.getAll()`), `type`, optional `targetUrl`, `templateIds` (multi-select from `templatesApi.getAll()`), `config` (`delayMin`, `delayMax`, `maxComments` nested), optional `useAI` / `aiPrompt` if exposed in UI.

- [ ] **Step 3:** Row actions: Pause, Resume, Cancel — wire to existing API; Sonner toasts; invalidate jobs query.

- [ ] **Step 4:** Remove placeholder copy (“later phase”); verify against running backend.

---

### Task 22: Templates page — list and CRUD

**Files (typical):**
- Modify: `frontend/src/routes/templates.tsx`
- Add: `frontend/src/hooks/useTemplates.ts`

- [ ] **Step 1:** List templates (`GET /api/templates`): name, platform, active, use count, content preview.

- [ ] **Step 2:** Create / edit dialog: `name`, `content`, optional `variables` (JSON), `isActive`, optional `platform` — map to `CreateTemplateDto` / `UpdateTemplateDto`.

- [ ] **Step 3:** Delete with confirmation dialog.

- [ ] **Step 4:** Remove placeholder; build passes.

---

### Task 23: Settings page — view and edit key/value settings

**Files (typical):**
- Modify: `frontend/src/routes/settings.tsx`
- Add: `frontend/src/hooks/useSettings.ts`

- [ ] **Step 1:** `GET /api/settings` — render rows: key, description (if returned), masked or editable value.

- [ ] **Step 2:** Per-row save or single form: `PUT /api/settings/:key` with `{ value, description? }` per `UpsertSettingDto` (adjust to backend types).

- [ ] **Step 3:** Handle sensitive keys (e.g. API keys) — optional “show value” toggle; Sonner on success/failure.

- [ ] **Step 4:** Remove placeholder.

---

### Task 24: Documentation and parity check

- [ ] **Step 1:** Update root `README.md` **Usage** section: state that Accounts/Templates/Jobs/Settings are manageable from the UI when Phase 8 is done (remove “only curl” implication if any).

- [ ] **Step 2:** Re-run Task 19 E2E steps: prefer UI for account creation where applicable; document any remaining API-only steps.

- [ ] **Step 3:** Align `docs/superpowers/specs/2026-03-27-facebook-tiktok-seeding-tool-design.md` §11.4 (Phase 8) with what was shipped.

---

## Implementation Complete! 🎉

**Scope note:** Phases 1–7 cover infrastructure, backend, workers, monitoring, and dashboard shell + accounts list. **Phase 8 (Parser 8)** completes **operator UI** for create-account, jobs, templates, and settings as listed above.

**Next Steps:**

1. **Review this plan** - Make sure all tasks are clear
2. **Choose execution method:**
   - **Subagent-Driven (recommended):** Fresh subagent per task with reviews
   - **Inline Execution:** Execute tasks in this session with checkpoints

**Which execution approach would you like?**
