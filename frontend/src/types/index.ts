export type Platform = 'FACEBOOK' | 'TIKTOK'

export type AccountStatus = 'ACTIVE' | 'PAUSED' | 'BANNED' | 'WARNING'

export type JobStatus =
  | 'PENDING'
  | 'RUNNING'
  | 'PAUSED'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED'

export type JobType =
  | 'FACEBOOK_GROUP'
  | 'FACEBOOK_VIRAL'
  | 'TIKTOK_HASHTAG'
  | 'TIKTOK_VIRAL'

export type ProxyStatus = 'ACTIVE' | 'INACTIVE' | 'FAILED'

export interface Proxy {
  id: string
  host: string
  port: number
  username?: string | null
  status: ProxyStatus
  country?: string | null
}

export interface Account {
  id: string
  platform: Platform
  username: string
  displayName?: string | null
  status: AccountStatus
  health: number
  dailyLimit: number
  commentedToday: number
  lastCommentAt?: string | null
  createdAt: string
  updatedAt: string
  lastUsedAt?: string | null
  proxy?: Proxy | null
}

export interface Job {
  id: string
  accountId?: string
  type: JobType
  status: JobStatus
  progress: number
  targetUrl?: string | null
  targetId?: string | null
  useAI?: boolean
  templateIds?: string[]
  aiPrompt?: string | null
  successCount: number
  failureCount: number
  createdAt: string
  startedAt?: string | null
  completedAt?: string | null
  scheduledFor?: string | null
  config?: unknown
  account: {
    username: string
    platform: Platform
  }
}

export interface Template {
  id: string
  name: string
  content: string
  variables?: unknown
  isActive: boolean
  platform?: Platform | null
  useCount: number
  createdAt: string
}

export interface DashboardStats {
  activeAccounts: number
  totalAccounts: number
  runningJobs: number
  totalJobs: number
  commentsToday: number
  failedToday: number
  successRate: number
}

export interface DashboardRecentItem {
  id: string
  action: string
  success: boolean
  username: string
  platform: Platform
  timestamp: string
}
