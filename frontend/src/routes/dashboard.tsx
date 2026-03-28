import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Activity, CheckCircle, Users, XCircle } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { dashboardApi } from '@/services/api'
import { generatePagination, type PaginationItem } from '@/lib/generatePagination'
import { PAGINATION_PAGE, PAGINATION_ELLIPSIS_TYPE } from '@/lib/generatePagination'
import type { DashboardRecentItem } from '@/types'


function DashboardPage() {
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const res = await dashboardApi.getStats()
      return res.data
    },
    refetchInterval: 10_000,
  })

  const { data: recentData, isLoading: recentLoading } = useQuery<{
    data: DashboardRecentItem[];
    totalCount: number;
  }>({
    queryKey: ['dashboard-recent', currentPage, pageSize],
    queryFn: async () => {
      const res = await dashboardApi.getRecent(currentPage, pageSize)
      return res.data
    },
    placeholderData: (prev) => prev,
    refetchInterval: 5_000,
  })

  const recentActivity = recentData?.data ?? []
  const totalCount = recentData?.totalCount ?? 0
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const paginationItems: PaginationItem[] = generatePagination(currentPage, totalPages, { maxItems: 7 })

  if (statsLoading) {
    return (
      <div className="text-muted-foreground" role="status" aria-live="polite">
        Loading dashboard…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Accounts</CardTitle>
            <Users aria-hidden className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.activeAccounts ?? 0}</div>
            <p className="text-muted-foreground text-xs">{stats?.totalAccounts ?? 0} total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Running Jobs</CardTitle>
            <Activity aria-hidden className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.runningJobs ?? 0}</div>
            <p className="text-muted-foreground text-xs">{stats?.totalJobs ?? 0} total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Comments Today</CardTitle>
            <CheckCircle aria-hidden className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats?.commentsToday ?? 0}</div>
            <p className="text-muted-foreground text-xs">{stats?.successRate ?? 0}% success rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed Today</CardTitle>
            <XCircle aria-hidden className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats?.failedToday ?? 0}</div>
            <p className="text-muted-foreground text-xs">Requires attention</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-4" aria-label="Recent job activity">
            {recentLoading ? (
              <li className="text-muted-foreground">Loading…</li>
            ) : recentActivity.length === 0 ? (
              <li className="text-muted-foreground">No activity found.</li>
            ) : (
              (recentActivity as DashboardRecentItem[]).map((activity) => (
                <li
                  key={activity.id}
                  className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${activity.success ? 'bg-green-500' : 'bg-red-500'}`}
                      aria-label={activity.success ? 'Success' : 'Failure'}
                    />
                    <div>
                      <p className="text-sm font-medium">{activity.action}</p>
                      <p className="text-muted-foreground text-xs">
                        {activity.username} • {activity.platform}
                      </p>
                    </div>
                  </div>
                  <time
                    className="text-muted-foreground text-xs"
                    dateTime={activity.timestamp}
                  >
                    {new Date(activity.timestamp).toLocaleTimeString()}
                  </time>
                </li>
              ))
            )}
          </ul>
          {totalPages > 1 && (
            <nav className="flex justify-end mt-4" aria-label="Pagination">
              <ul className="inline-flex items-center gap-1">
                <li>
                  <button
                    className="px-2 py-1 rounded border text-sm disabled:opacity-50"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    Prev
                  </button>
                </li>
                {paginationItems.map((item, idx) => (
                  <li key={idx}>
                    {item.type === PAGINATION_PAGE ? (
                      <button
                        className={`px-2 py-1 rounded border text-sm ${item.isCurrent ? 'bg-primary text-white' : ''}`}
                        onClick={() => setCurrentPage(Number(item.value))}
                        aria-current={item.isCurrent ? 'page' : undefined}
                        disabled={item.isCurrent}
                      >
                        {item.value}
                      </button>
                    ) : item.type === PAGINATION_ELLIPSIS_TYPE ? (
                      <span className="px-2 py-1 text-sm select-none">…</span>
                    ) : null}
                  </li>
                ))}
                <li>
                  <button
                    className="px-2 py-1 rounded border text-sm disabled:opacity-50"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </button>
                </li>
              </ul>
            </nav>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
})
