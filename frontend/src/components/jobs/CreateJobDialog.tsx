import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { Account, JobType, Template } from '@/types'

const JOB_TYPES: JobType[] = [
  'FACEBOOK_GROUP',
  'FACEBOOK_VIRAL',
  'TIKTOK_HASHTAG',
  'TIKTOK_VIRAL',
]

type CreateJobDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (payload: Record<string, unknown>) => Promise<unknown>
  isCreating: boolean
  accounts: Account[]
  templates: Template[]
}

export const CreateJobDialog = ({
  open,
  onOpenChange,
  onCreate,
  isCreating,
  accounts,
  templates,
}: CreateJobDialogProps) => {
  const [accountId, setAccountId] = useState('')
  const [type, setType] = useState<JobType>('FACEBOOK_GROUP')
  const [targetUrl, setTargetUrl] = useState('')
  const [targetId, setTargetId] = useState('')
  const [useAI, setUseAI] = useState(false)
  const [aiPrompt, setAiPrompt] = useState('')
  const [scheduledFor, setScheduledFor] = useState('')
  const [delayMin, setDelayMin] = useState('60')
  const [delayMax, setDelayMax] = useState('120')
  const [maxComments, setMaxComments] = useState('10')
  const [selectedTemplates, setSelectedTemplates] = useState<Set<string>>(new Set())

  const activeAccounts = accounts.filter((a) => a.status === 'ACTIVE')

  const handleToggleTemplate = (id: string) => {
    setSelectedTemplates((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const resetForm = () => {
    setAccountId('')
    setType('FACEBOOK_GROUP')
    setTargetUrl('')
    setTargetId('')
    setUseAI(false)
    setAiPrompt('')
    setScheduledFor('')
    setDelayMin('60')
    setDelayMax('120')
    setMaxComments('10')
    setSelectedTemplates(new Set())
  }

  const handleOpenChange = (next: boolean) => {
    if (!next) resetForm()
    onOpenChange(next)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!accountId) return

    const dm = Number(delayMin)
    const dmax = Number(delayMax)
    const mc = Number(maxComments)
    const payload: Record<string, unknown> = {
      accountId,
      type,
      useAI,
      templateIds: Array.from(selectedTemplates),
      config: {
        delayMin: Number.isFinite(dm) ? dm : 60,
        delayMax: Number.isFinite(dmax) ? dmax : 120,
        maxComments: Number.isFinite(mc) ? mc : 10,
      },
    }

    const tu = targetUrl.trim()
    if (tu) payload.targetUrl = tu
    const tid = targetId.trim()
    if (tid) payload.targetId = tid
    const ap = aiPrompt.trim()
    if (ap) payload.aiPrompt = ap
    if (scheduledFor) {
      payload.scheduledFor = new Date(scheduledFor).toISOString()
    }

    try {
      await onCreate(payload)
      handleOpenChange(false)
    } catch {
      /* toast from hook */
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="max-h-[90vh] overflow-y-auto sm:max-w-lg"
        aria-describedby={undefined}
      >
        <DialogHeader>
          <DialogTitle>Create job</DialogTitle>
          <DialogDescription>
            Create a queued job for an active account. Template selection and delays apply to comment
            automation.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="job-account">Account (active only)</Label>
            <select
              id="job-account"
              required
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              aria-label="Account"
              value={accountId}
              onChange={(ev) => setAccountId(ev.target.value)}
            >
              <option value="">Select account</option>
              {activeAccounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.platform} / {a.username}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="job-type">Job type</Label>
            <select
              id="job-type"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              aria-label="Job type"
              value={type}
              onChange={(ev) => setType(ev.target.value as JobType)}
            >
              {JOB_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="job-target-url">Target URL (optional)</Label>
            <Input
              id="job-target-url"
              value={targetUrl}
              onChange={(ev) => setTargetUrl(ev.target.value)}
              placeholder="https://..."
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="job-target-id">Target ID (optional)</Label>
            <Input
              id="job-target-id"
              value={targetId}
              onChange={(ev) => setTargetId(ev.target.value)}
            />
          </div>
          <div className="space-y-2">
            <span className="text-sm font-medium">Templates</span>
            <ul className="max-h-32 space-y-1 overflow-y-auto rounded-md border p-2 text-sm" role="list">
              {templates.length === 0 ? (
                <li className="text-muted-foreground">No templates yet</li>
              ) : (
                templates.map((tmpl) => (
                  <li key={tmpl.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={`tmpl-${tmpl.id}`}
                      checked={selectedTemplates.has(tmpl.id)}
                      onChange={() => handleToggleTemplate(tmpl.id)}
                      className="h-4 w-4 rounded border"
                      aria-label={`Include template ${tmpl.name}`}
                    />
                    <label htmlFor={`tmpl-${tmpl.id}`} className="cursor-pointer">
                      {tmpl.name}
                    </label>
                  </li>
                ))
              )}
            </ul>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-2">
              <Label htmlFor="job-delay-min">Delay min (s)</Label>
              <Input
                id="job-delay-min"
                type="number"
                min={0}
                value={delayMin}
                onChange={(ev) => setDelayMin(ev.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="job-delay-max">Delay max (s)</Label>
              <Input
                id="job-delay-max"
                type="number"
                min={0}
                value={delayMax}
                onChange={(ev) => setDelayMax(ev.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="job-max-comments">Max comments</Label>
              <Input
                id="job-max-comments"
                type="number"
                min={1}
                value={maxComments}
                onChange={(ev) => setMaxComments(ev.target.value)}
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="job-use-ai"
              checked={useAI}
              onChange={(ev) => setUseAI(ev.target.checked)}
              className="h-4 w-4 rounded border"
              aria-label="Use AI for comments"
            />
            <Label htmlFor="job-use-ai" className="cursor-pointer font-normal">
              Use AI generation
            </Label>
          </div>
          <div className="space-y-2">
            <Label htmlFor="job-ai-prompt">AI prompt (optional)</Label>
            <Textarea
              id="job-ai-prompt"
              rows={3}
              value={aiPrompt}
              onChange={(ev) => setAiPrompt(ev.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="job-scheduled">Scheduled for (optional)</Label>
            <Input
              id="job-scheduled"
              type="datetime-local"
              value={scheduledFor}
              onChange={(ev) => setScheduledFor(ev.target.value)}
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isCreating || !accountId}>
              {isCreating ? 'Creating…' : 'Create job'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
