# Facebook & TikTok Seeding Tool - Design Specification

**Date:** 2026-03-27  
**Status:** Design complete; Phases 1–8 implemented; **Phase 8 (Parser 8)** operator UI described in §11.4 (shipped: accounts create, jobs, templates, settings routes)  
**Purpose:** Internal marketing automation tool for commenting on Facebook groups and TikTok videos

---

## Executive Summary

This specification details a comprehensive automation tool for posting comments on Facebook and TikTok platforms. The system is designed for internal use with a focus on:

- **Multi-platform support**: Facebook groups/viral posts and TikTok hashtag/trending videos
- **AI-powered content**: OpenRouter integration for contextual comment generation
- **Anti-detection**: Human-like behavior simulation and proxy rotation
- **Monitoring**: Real-time dashboard with Telegram alerts
- **Scalability**: Support for multiple accounts with rate limiting

**⚠️ Legal & ToS Notice:** This tool automates interactions on platforms that prohibit automation. Use at your own risk. Account bans and legal consequences are possible.

---

## 1. System Architecture

### 1.1 Technology Stack

**Backend:**
- **Framework:** NestJS (Node.js)
- **Runtime:** Node.js 20+
- **Database:** PostgreSQL (production) / SQLite (development)
- **ORM:** Prisma
- **Queue:** BullMQ with Redis
- **Browser Automation:** Playwright
- **AI:** OpenRouter API

**Frontend:**
- **Framework:** React 19 with TypeScript
- **Bundler:** Vite
- **Routing:** TanStack Router
- **Styling:** TailwindCSS
- **Components:** shadcn/ui
- **State Management:** Zustand + React Query
- **Forms:** React Hook Form + Zod

**Infrastructure:**
- **Redis:** Job queue and caching
- **PostgreSQL:** Primary data store
- **Docker Compose:** Local development orchestration

### 1.2 Architecture Overview

```
┌─────────────────────────────────────────┐
│   React Frontend (Vite - Port 5173)    │
│   - TanStack Router                     │
│   - shadcn/ui + TailwindCSS             │
│   - React Query for data fetching       │
└────────────────┬────────────────────────┘
                 │ REST API (Axios)
                 │
┌────────────────▼────────────────────────┐
│     NestJS Backend (Port 3000)          │
│  ┌──────────────────────────────────┐  │
│  │   REST API Controllers           │  │
│  │  - Accounts, Jobs, Templates     │  │
│  │  - Proxies, Settings, Dashboard  │  │
│  └──────────┬───────────────────────┘  │
│             │                           │
│  ┌──────────▼───────────────────────┐  │
│  │      Services Layer              │  │
│  │  - Business Logic                │  │
│  │  - BullMQ Queue Management       │  │
│  └──────────┬───────────────────────┘  │
│             │                           │
│  ┌──────────▼───────────────────────┐  │
│  │    Background Workers            │  │
│  │  - FacebookWorker                │  │
│  │  - TikTokWorker                  │  │
│  │  - AIWorker (OpenRouter)         │  │
│  └──────────┬───────────────────────┘  │
└─────────────┼───────────────────────────┘
              │
    ┌─────────┴─────────┐
    │                   │
┌───▼────┐        ┌─────▼──────┐
│ Redis  │        │ PostgreSQL │
│(BullMQ)│        │  (Prisma)  │
└────────┘        └────────────┘
```

### 1.3 Process Isolation

- **API process:** NestJS HTTP server (`/api` on port 3000) — REST only; no UI rendering on the backend.
- **Frontend process:** Vite + React SPA (port 5173) — static UI; talks to Nest via Axios.
- **Worker process:** Separate Node.js process(es) for BullMQ consumers (Playwright, job execution).
- **Redis:** Job queue and coordination.
- **Database:** PostgreSQL (Prisma).

**Benefits:**
- Worker crashes don't block the dashboard API (queue semantics still apply)
- Frontend can be deployed or developed independently of workers
- Clear separation: UI ↔ REST ↔ services ↔ workers

---

## 2. Database Schema

### 2.1 Entity Relationship Diagram

```
┌──────────────┐         ┌──────────────┐
│   Account    │◄────┐   │   Proxy      │
│              │     │   │              │
│ - id         │     │   │ - id         │
│ - platform   │     │   │ - host       │
│ - username   │     │   │ - port       │
│ - cookies    │     │   │ - username   │
│ - status     │     │   │ - password   │
│ - health     │     │   │ - status     │
│ - proxyId    │─────┘   └──────────────┘
└──────┬───────┘
       │ 1:N
       │
┌──────▼───────┐         ┌──────────────┐
│     Job      │────────►│   JobLog     │
│              │   1:N   │              │
│ - id         │         │ - id         │
│ - accountId  │         │ - jobId      │
│ - type       │         │ - action     │
│ - status     │         │ - success    │
│ - config     │         │ - timestamp  │
└──────────────┘         └──────────────┘

┌──────────────┐         ┌──────────────┐
│   Template   │         │   Setting    │
│              │         │              │
│ - id         │         │ - key        │
│ - name       │         │ - value      │
│ - content    │         │ - description│
│ - variables  │         └──────────────┘
│ - isActive   │
└──────────────┘
```

### 2.2 Prisma Schema

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// Accounts - Facebook/TikTok accounts for automation
model Account {
  id          String        @id @default(cuid())
  platform    Platform
  username    String
  displayName String?
  cookies     Json          // Encrypted session cookies
  status      AccountStatus @default(ACTIVE)
  health      Int           @default(100) // 0-100 health score
  
  // Rate limiting
  dailyLimit     Int      @default(50)
  commentedToday Int      @default(0)
  lastCommentAt  DateTime?
  
  // Proxy
  proxyId   String?
  proxy     Proxy?  @relation(fields: [proxyId], references: [id])
  
  // Timestamps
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
  ACTIVE   // Operating normally
  PAUSED   // Temporarily disabled
  BANNED   // Platform banned
  WARNING  // Rate limit or captcha warnings
}

// Proxies - IP rotation for accounts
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

// Jobs - Comment automation jobs
model Job {
  id        String    @id @default(cuid())
  accountId String
  account   Account   @relation(fields: [accountId], references: [id], onDelete: Cascade)
  type      JobType
  
  // Target configuration
  targetUrl String?
  targetId  String?
  
  // Content strategy
  useAI       Boolean  @default(false)
  templateIds String[]
  aiPrompt    String?
  
  // Status
  status   JobStatus @default(PENDING)
  progress Int       @default(0)
  
  // Timing
  scheduledFor DateTime?
  startedAt    DateTime?
  completedAt  DateTime?
  
  // Results
  totalAttempts Int     @default(0)
  successCount  Int     @default(0)
  failureCount  Int     @default(0)
  errorMessage  String?
  
  // Job-specific config
  config Json
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  logs JobLog[]
  
  @@index([accountId, status])
  @@index([status, scheduledFor])
}

enum JobType {
  FACEBOOK_GROUP  // Comment in specific group
  FACEBOOK_VIRAL  // Comment on viral posts
  TIKTOK_HASHTAG  // Comment on hashtag videos
  TIKTOK_VIRAL    // Comment on trending videos
}

enum JobStatus {
  PENDING
  RUNNING
  PAUSED
  COMPLETED
  FAILED
  CANCELLED
}

// Job Logs - Activity tracking
model JobLog {
  id        String   @id @default(cuid())
  jobId     String
  job       Job      @relation(fields: [jobId], references: [id], onDelete: Cascade)
  action    String   // "comment_posted", "post_skipped", "error"
  postUrl   String?
  postTitle String?
  comment   String?
  result    Json?
  success   Boolean
  error     String?
  timestamp DateTime @default(now())
  
  @@index([jobId, timestamp])
}

// Templates - Comment templates
model Template {
  id        String    @id @default(cuid())
  name      String
  content   String    // "Hay quá! {{emoji}}"
  variables Json?     // { emoji: ["😊", "👍", "🔥"] }
  isActive  Boolean   @default(true)
  platform  Platform?
  
  // Stats
  useCount  Int       @default(0)
  lastUsed  DateTime?
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  @@index([platform, isActive])
}

// Settings - App configuration (no auth)
model Setting {
  key         String   @id
  value       Json
  description String?
  updatedAt   DateTime @updatedAt
}
```

### 2.3 Key Design Decisions

1. **No Authentication:** Internal tool - no user management needed
2. **Encrypted Cookies:** Store session cookies encrypted (not passwords)
3. **Health Score:** Track account health (0-100), auto-pause when < 20
4. **Rate Limiting:** Track daily comment counts per account
5. **Job Config:** Flexible JSON config for different job types
6. **Proxy Association:** N accounts can share 1 proxy

---

## 3. Backend Implementation (NestJS)

### 3.1 Module Structure

```
backend/src/
├── main.ts
├── app.module.ts
│
├── modules/
│   ├── accounts/        # Account CRUD
│   ├── jobs/            # Job management
│   ├── templates/       # Template CRUD
│   ├── proxies/         # Proxy management
│   ├── settings/        # App settings
│   └── dashboard/       # Stats & monitoring
│
├── queue/
│   ├── queue.module.ts
│   ├── queue.service.ts
│   └── processors/
│       ├── facebook.processor.ts
│       └── tiktok.processor.ts
│
├── workers/
│   ├── base.worker.ts
│   ├── facebook.worker.ts
│   └── tiktok.worker.ts
│
└── common/
    ├── database/
    │   └── prisma.service.ts
    ├── browser/
    │   ├── browser.service.ts
    │   └── anti-detect.service.ts
    ├── ai/
    │   └── openrouter.service.ts
    └── notifications/
        └── telegram.service.ts
```

### 3.2 API Endpoints

```
Backend API (Port 3000)

Accounts:
  GET    /api/accounts              - List all accounts
  GET    /api/accounts/:id          - Get account details
  POST   /api/accounts              - Create account
  PATCH  /api/accounts/:id          - Update account
  DELETE /api/accounts/:id          - Delete account
  PATCH  /api/accounts/:id/pause    - Pause account

Jobs:
  GET    /api/jobs                  - List all jobs
  GET    /api/jobs/:id              - Get job details + logs
  POST   /api/jobs                  - Create new job
  PATCH  /api/jobs/:id/pause        - Pause job
  PATCH  /api/jobs/:id/resume       - Resume job
  DELETE /api/jobs/:id              - Cancel job

Templates:
  GET    /api/templates             - List templates
  POST   /api/templates             - Create template
  PATCH  /api/templates/:id         - Update template
  DELETE /api/templates/:id         - Delete template

Proxies:
  GET    /api/proxies               - List proxies
  POST   /api/proxies               - Add proxy
  PATCH  /api/proxies/:id           - Update proxy
  DELETE /api/proxies/:id           - Delete proxy

Settings:
  GET    /api/settings              - Get all settings
  PATCH  /api/settings/:key         - Update setting

Dashboard:
  GET    /api/dashboard/stats       - Overview stats
  GET    /api/dashboard/recent      - Recent activity (last 20)

Health:
  GET    /api/health                - System health check
```

### 3.3 Queue Service (BullMQ)

```typescript
@Injectable()
export class QueueService {
  constructor(
    @InjectQueue('facebook') private facebookQueue: Queue,
    @InjectQueue('tiktok') private tiktokQueue: Queue,
  ) {}

  async addFacebookJob(jobData: any) {
    return this.facebookQueue.add('comment', jobData, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
      removeOnComplete: 100,
      removeOnFail: 500,
    });
  }

  async addTikTokJob(jobData: any) {
    return this.tiktokQueue.add('comment', jobData, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
    });
  }
}
```

### 3.4 Browser Service (Playwright)

- **Context creation** with cookies and proxy
- **Anti-detection scripts** injection
- **Human-like interactions** (typing, scrolling, mouse movements)
- **Captcha/ban detection**

---

## 4. Frontend Implementation (React + Vite)

### 4.1 Directory Structure

```
frontend/src/
├── routes/              # TanStack Router files
│   ├── __root.tsx       # Layout wrapper
│   ├── index.tsx        # Redirect to /dashboard
│   ├── dashboard.tsx    # Overview
│   ├── accounts.tsx     # Account management
│   ├── jobs.tsx         # Job list
│   ├── jobs.$jobId.tsx  # Job detail
│   ├── templates.tsx    # Template management
│   ├── proxies.tsx      # Proxy management
│   └── settings.tsx     # App settings
│
├── components/
│   ├── ui/              # shadcn/ui components
│   ├── layout/          # Sidebar, Header, Layout
│   └── features/        # Feature-specific components
│
├── hooks/               # React Query hooks
│   ├── useAccounts.ts
│   ├── useJobs.ts
│   ├── useTemplates.ts
│   └── useSettings.ts
│
├── services/
│   └── api.ts           # Axios client + API methods
│
└── types/
    └── index.ts         # TypeScript types
```

### 4.2 Key Features

✅ **Type-safe routing** with TanStack Router  
✅ **Real-time updates** with React Query (auto-refetch)  
✅ **Toast notifications** with Sonner  
✅ **Form validation** with React Hook Form + Zod  
✅ **Responsive design** with TailwindCSS  
✅ **Dark mode ready** via shadcn/ui theming  

### 4.3 Dashboard Components

- **Stats Cards:** Active accounts, running jobs, comments today, failures
- **Recent Activity:** Real-time log stream
- **Charts:** Success rate, daily trends (optional)

---

## 5. Worker Implementation & Anti-Detection

### 5.1 Base Worker Pattern

```typescript
export abstract class BaseWorker {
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
      window.scrollBy({ top: amount, behavior: 'smooth' });
    }, scrollAmount);
    await this.randomDelay(1, 3);
  }

  protected async checkForCaptcha(page: any): Promise<boolean> {
    // Check for reCAPTCHA, hCaptcha, etc.
  }

  protected async checkForBan(page: any): Promise<boolean> {
    // Check for ban messages
  }

  abstract run(account: any, config: any): Promise<WorkerResult>;
}
```

### 5.2 Facebook Worker Logic

1. **Navigate to Facebook** with cookies
2. **Verify login status** - throw error if cookies expired
3. **Check for captcha/ban** - pause account if detected
4. **Execute job type:**
   - **FACEBOOK_GROUP:** Navigate to group → scroll → find posts → filter → comment
   - **FACEBOOK_VIRAL:** Stay on News Feed → find high-engagement posts → comment
5. **For each post:**
   - Apply filters (min likes, keywords)
   - Generate comment (AI or template)
   - Post with human-like typing
   - Random delay (2-5 minutes)
   - Occasional random activities (scroll, mouse move)
6. **Update account stats** (commentedToday, lastCommentAt)

### 5.3 Anti-Detection Techniques

| Technique | Implementation |
|-----------|---------------|
| **Random Delays** | 2-5 minutes between comments |
| **Human Typing** | 50-200ms per keystroke |
| **Mouse Movements** | Random movements before clicks |
| **Scrolling** | Smooth scroll with random amounts |
| **Fingerprint Spoofing** | Canvas, WebGL, Audio fingerprints |
| **User Agent Rotation** | Different UA per account |
| **Proxy Rotation** | Unique IP per account |
| **Cookie Management** | Maintain persistent sessions |
| **Rate Limiting** | Respect daily limits (default 50/day) |
| **Random Activities** | Occasional scroll/move without commenting |

### 5.4 Anti-Detection Scripts

```javascript
// Injected into browser context
Object.defineProperty(navigator, 'webdriver', { get: () => false });
Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3, 4, 5] });
Object.defineProperty(navigator, 'languages', { get: () => ['vi-VN', 'vi', 'en-US', 'en'] });
```

---

## 6. Error Handling & Monitoring

### 6.1 Custom Error Types

```typescript
AccountBannedError      // Account banned by platform
CaptchaDetectedError    // Captcha challenge detected
RateLimitError          // Rate limit reached
CookiesExpiredError     // Session cookies expired
ProxyFailedError        // Proxy connection failed
```

### 6.2 Error Recovery Strategy

| Error Type | Action Taken |
|------------|--------------|
| **AccountBanned** | Set status=BANNED, health=0, pause job, alert admin |
| **CaptchaDetected** | Set status=WARNING, health-=20, pause job for 1 hour |
| **RateLimit** | Set status=WARNING, health-=10, pause until tomorrow |
| **CookiesExpired** | Set status=PAUSED, health-=30, alert admin to update cookies |
| **ProxyFailed** | Mark proxy as FAILED, pause job, alert admin |
| **Generic** | Log error, health-=5, alert if critical |

### 6.3 Monitoring Features

**Health Check Endpoint:**
```
GET /api/health
{
  status: "ok",
  checks: {
    database: { status: "healthy" },
    queues: { facebook: { active: 3, failed: 0 }, tiktok: { ... } },
    accounts: { ACTIVE: 10, PAUSED: 2, BANNED: 1 }
  }
}
```

**Dashboard Stats:**
- Active accounts / total accounts
- Running jobs / total jobs
- Comments today / success rate
- Failed attempts today

**Recent Activity Stream:**
- Last 20 actions with success/failure status
- Account, platform, action, timestamp

**Telegram Notifications:**
- 🚫 Account banned
- ⚠️ Captcha detected
- ⏱️ Rate limit reached
- 🔑 Cookies expired
- 🌐 Proxy failed
- 💥 Critical errors
- 📊 Daily summary (9 AM)

**Cron Jobs:**
- Daily summary at 9 AM
- Reset daily counters at midnight
- Health check every 5 minutes (auto-pause low-health accounts)

---

## 7. Deployment & Operations

### 7.1 Environment Variables

```env
# Backend
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://user:pass@localhost:5432/seeding
REDIS_URL=redis://localhost:6379

# Frontend
VITE_API_URL=http://localhost:3000/api

# Settings (stored in DB, not env)
# - openrouter_api_key
# - telegram_bot_token
# - telegram_chat_id
# - default_delay_min
# - default_delay_max
```

### 7.2 Docker Compose (Development)

```yaml
version: '3.8'
services:
  redis:
    image: redis:7-alpine
    ports: ['6379:6379']
  
  postgres:
    image: postgres:16-alpine
    ports: ['5432:5432']
    environment:
      POSTGRES_DB: seeding
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
```

### 7.3 Running the Application

```bash
# Backend
cd backend
npm install
npx prisma migrate dev
npm run start:dev

# Workers (separate terminal)
npm run start:workers

# Frontend
cd frontend
npm install
npm run dev
```

### 7.4 Production Considerations

- **Use PM2** for process management (backend + workers)
- **Use managed Redis** (Upstash, ElastiCache)
- **Use managed PostgreSQL** (Supabase, Render, Railway)
- **Enable CORS** properly between frontend/backend
- **Use HTTPS** for production API
- **Set up logging** (Winston, Pino)
- **Monitor resource usage** (CPU, Memory for Playwright instances)

---

## 8. Security & Compliance

### 8.1 Data Security

- **Cookie encryption:** Encrypt cookies at rest using AES-256
- **No passwords:** Never store account passwords
- **Internal use only:** No public access, no authentication needed
- **Rate limiting:** Prevent abuse of API endpoints

### 8.2 Platform ToS Compliance

⚠️ **This tool violates Facebook and TikTok Terms of Service.**

**Risks:**
- Account suspension/permanent ban
- IP blocking
- Legal action (in extreme cases)

**Mitigation:**
- Use burner accounts, not primary accounts
- Keep comment frequency low (default 50/day)
- Use high-quality, contextual comments (not spam)
- Rotate proxies to avoid IP bans
- Monitor account health and pause proactively

### 8.3 Ethical Use Guidelines

- **No spam:** Generate meaningful, contextual comments
- **No harassment:** Avoid targeting individuals negatively
- **No misinformation:** Don't spread false information
- **Respect platforms:** Don't overwhelm with high-volume automation
- **Internal marketing only:** Use for legitimate business purposes

---

## 9. Future Enhancements (Out of Scope)

These features are not included in the initial implementation but could be added later:

- **Instagram support:** Add Instagram worker
- **Scheduler UI:** Visual scheduler for job timing
- **A/B testing:** Test different comment strategies
- **Analytics:** Detailed engagement tracking (likes on comments, replies)
- **Browser profiles:** Save full browser profiles per account
- **Multi-language:** Support multiple languages for comments
- **Captcha solving:** Integration with 2captcha or similar services
- **Account warmup:** Gradual increase in activity for new accounts
- **Content calendar:** Plan and schedule posts in advance

---

## 10. Success Criteria

The tool is considered successful if it achieves:

✅ Successfully comments on target posts without immediate detection  
✅ Dashboard provides real-time visibility into system status  
✅ Error recovery automatically handles common failure scenarios  
✅ Account health system prevents over-use and proactively pauses risky accounts  
✅ Telegram alerts notify team of critical issues promptly  
✅ System runs stably for 24+ hours without crashes  
✅ Comment success rate > 80% under normal conditions  

---

## 11. Implementation Notes

### 11.1 Start with MVP

**Phase 1 (MVP):**
- Facebook group commenting only
- Template-based comments (no AI initially)
- Basic dashboard with manual job creation
- Simple error handling with Telegram alerts

**Phase 2:**
- Add AI comment generation
- TikTok worker implementation
- Advanced filters (engagement, keywords)
- Improved anti-detection techniques

**Phase 3:**
- Proxy rotation system
- Advanced monitoring and analytics
- Performance optimizations

### 11.2 Testing Strategy

- **Unit tests:** Core business logic (template rendering, rate limiting)
- **Integration tests:** API endpoints with test database
- **Manual testing:** Browser automation with test accounts
- **Production testing:** Start with 1-2 accounts, gradually scale

### 11.3 Known Limitations

- **Captchas:** Cannot automatically solve captchas (requires manual intervention)
- **Platform changes:** Selectors may break when Facebook/TikTok update UI
- **Detection:** Despite anti-detection efforts, platforms may still detect automation
- **Performance:** Playwright instances are memory-intensive (limit concurrent workers)

### 11.4 Phase 8 (Parser 8) — Operator UI completion

**Implemented:** Phase 8 added **operator-facing screens** on top of the existing **NestJS API**, **BullMQ workers**, and **dashboard + accounts** work from earlier phases—**without new backend modules**. The UI uses the shared Axios client in `frontend/src/services/api.ts` and the routes `/accounts`, `/jobs`, `/templates`, `/settings`.

| Area | UI deliverable (as shipped) | API |
|------|----------------|-----|
| Accounts | **Add Account** dialog: `platform`, `username`, `cookies` JSON (textarea), optional `displayName`, `proxyId`, `dailyLimit`; list + pause/delete unchanged | `POST /api/accounts` |
| Jobs | Table with progress/target/account; **Create job** dialog (`CreateJobDto` + `JobConfigDto`); row actions pause / resume / cancel | `GET/POST/PATCH/DELETE /api/jobs` |
| Templates | Table with preview; create/edit dialog; delete confirmation | `GET/POST/PATCH/DELETE /api/templates` |
| Settings | Table per key; edit value (textarea for JSON objects) and description; masked inputs + reveal for sensitive key names | `GET/PUT /api/settings` |

**Acceptance:** Operators can follow the README **Usage** section using the browser for accounts, templates, jobs, settings, and dashboard; Swagger/`curl` remain optional for debugging and automation.

**Explicitly deferred past Phase 8:** Proxies CRUD UI (unless prioritized), calendar/scheduler UI, multi-step platform-specific wizards beyond current DTOs.

---

## Conclusion

This specification provides a comprehensive blueprint for building a Facebook and TikTok comment automation tool. The system balances automation efficiency with anti-detection techniques, providing a monitoring-first approach to minimize risks.

The architecture is designed for:
- **Maintainability:** Clean separation of concerns, modular design
- **Scalability:** Queue-based architecture, multiple workers
- **Reliability:** Error recovery, health monitoring, automatic pausing
- **Observability:** Real-time dashboard, logs, Telegram alerts

**Next Steps:** Create implementation plan with detailed task breakdown for development.
