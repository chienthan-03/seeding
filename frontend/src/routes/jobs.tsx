import { createFileRoute } from '@tanstack/react-router'
import { Pause, Play, Square } from 'lucide-react'
import { useState } from 'react'

import { CreateJobDialog } from '@/components/jobs/CreateJobDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useAccounts } from '@/hooks/useAccounts'
import { useJobs } from '@/hooks/useJobs'
import { useTemplates } from '@/hooks/useTemplates'
import type { Job, JobStatus } from '@/types'

const statusVariant: Record<JobStatus, string> = {
  PENDING: 'bg-slate-600 text-white',
  RUNNING: 'bg-blue-600 text-white',
  PAUSED: 'bg-amber-500 text-white',
  COMPLETED: 'bg-green-600 text-white',
  FAILED: 'bg-red-600 text-white',
  CANCELLED: 'bg-gray-500 text-white',
}

function JobsPage() {
  const { accounts, isLoading: accountsLoading } = useAccounts()
  const { templates, isLoading: templatesLoading } = useTemplates()
  const { jobs, isLoading, createJobAsync, pauseJob, resumeJob, cancelJob, isCreating } = useJobs()
  const [createOpen, setCreateOpen] = useState(false)

  const loading = isLoading || accountsLoading || templatesLoading

  if (loading) {
    return (
      <div className="text-muted-foreground" role="status" aria-live="polite">
        Loading jobs…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Jobs</h1>
        <Button type="button" onClick={() => setCreateOpen(true)}>
          Create job
        </Button>
      </div>

      <CreateJobDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreate={(payload) => createJobAsync(payload)}
        isCreating={isCreating}
        accounts={accounts ?? []}
        templates={templates}
      />

      {jobs.length === 0 ? (
        <p className="text-muted-foreground">No jobs yet. Create one to enqueue work.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Type</TableHead>
              <TableHead scope="col">Status</TableHead>
              <TableHead scope="col">Progress</TableHead>
              <TableHead scope="col">Target</TableHead>
              <TableHead scope="col">Account</TableHead>
              <TableHead scope="col">Created</TableHead>
              <TableHead scope="col">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {jobs.map((job: Job) => (
              <TableRow key={job.id}>
                <TableCell className="font-mono text-xs">{job.type}</TableCell>
                <TableCell>
                  <Badge className={statusVariant[job.status] ?? 'bg-gray-500'}>{job.status}</Badge>
                </TableCell>
                <TableCell>
                  <div
                    className="flex items-center gap-2"
                    role="progressbar"
                    aria-valuenow={job.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Progress ${job.progress}%`}
                  >
                    <div className="h-2 w-16 rounded-full bg-gray-200 dark:bg-gray-700">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${job.progress}%` }}
                      />
                    </div>
                    <span className="text-xs">{job.progress}%</span>
                  </div>
                </TableCell>
                <TableCell className="max-w-[200px] truncate text-xs">
                  {job.targetUrl ?? job.targetId ?? '—'}
                </TableCell>
                <TableCell>
                  {job.account.platform} / {job.account.username}
                </TableCell>
                <TableCell className="whitespace-nowrap text-xs">
                  {new Date(job.createdAt).toLocaleString()}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {(job.status === 'PENDING' || job.status === 'RUNNING') && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        aria-label="Pause job"
                        onClick={() => pauseJob(job.id)}
                      >
                        <Pause className="h-4 w-4" aria-hidden />
                      </Button>
                    )}
                    {job.status === 'PAUSED' && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        aria-label="Resume job"
                        onClick={() => resumeJob(job.id)}
                      >
                        <Play className="h-4 w-4" aria-hidden />
                      </Button>
                    )}
                    {job.status !== 'COMPLETED' &&
                      job.status !== 'CANCELLED' &&
                      job.status !== 'FAILED' && (
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          aria-label="Cancel job"
                          onClick={() => cancelJob(job.id)}
                        >
                          <Square className="h-4 w-4" aria-hidden />
                        </Button>
                      )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}

export const Route = createFileRoute('/jobs')({
  component: JobsPage,
})
