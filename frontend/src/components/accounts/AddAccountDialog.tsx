import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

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
import { createAccountFormSchema, type CreateAccountFormValues } from '@/schemas/create-account'
import { proxiesApi } from '@/services/api'

type AddAccountDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (payload: Record<string, unknown>) => Promise<unknown>
  isCreating: boolean
}

const defaultCookies = '{\n  "session": "paste-cookie-data"\n}'

export const AddAccountDialog = ({ open, onOpenChange, onCreate, isCreating }: AddAccountDialogProps) => {
  const { data: proxies } = useQuery({
    queryKey: ['proxies'],
    queryFn: async () => {
      const res = await proxiesApi.getAll()
      return res.data as Array<{ id: string; host: string; port: number }>
    },
    enabled: open,
  })

  const form = useForm<CreateAccountFormValues>({
    resolver: zodResolver(createAccountFormSchema),
    defaultValues: {
      platform: 'FACEBOOK',
      username: '',
      displayName: '',
      cookiesText: defaultCookies,
      proxyId: '',
      dailyLimit: '',
    },
  })

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      form.reset({
        platform: 'FACEBOOK',
        username: '',
        displayName: '',
        cookiesText: defaultCookies,
        proxyId: '',
        dailyLimit: '',
      })
    }
    onOpenChange(next)
  }

  const handleSubmit = form.handleSubmit(async (values) => {
    let cookies: Record<string, unknown>
    try {
      cookies = JSON.parse(values.cookiesText) as Record<string, unknown>
    } catch {
      toast.error('Could not parse cookies JSON')
      return
    }

    const payload: Record<string, unknown> = {
      platform: values.platform,
      username: values.username.trim(),
      cookies,
    }
    const dn = values.displayName?.trim()
    if (dn) payload.displayName = dn
    const pid = values.proxyId?.trim()
    if (pid) payload.proxyId = pid
    const dl = values.dailyLimit?.trim()
    if (dl) {
      const n = Number(dl)
      if (Number.isFinite(n) && n >= 1) payload.dailyLimit = n
    }

    try {
      await onCreate(payload)
      handleOpenChange(false)
    } catch {
      /* toast already from mutation */
    }
  })

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Add account</DialogTitle>
          <DialogDescription>
            Create a new account with platform credentials and session cookies (JSON object).
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="add-account-platform">Platform</Label>
            <select
              id="add-account-platform"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Platform"
              {...form.register('platform')}
            >
              <option value="FACEBOOK">FACEBOOK</option>
              <option value="TIKTOK">TIKTOK</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="add-account-username">Username</Label>
            <Input id="add-account-username" autoComplete="off" {...form.register('username')} />
            {form.formState.errors.username && (
              <p className="text-sm text-destructive">{form.formState.errors.username.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="add-account-display">Display name (optional)</Label>
            <Input id="add-account-display" autoComplete="off" {...form.register('displayName')} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="add-account-cookies">Cookies (JSON object)</Label>
            <Textarea
              id="add-account-cookies"
              className="font-mono text-xs"
              rows={8}
              {...form.register('cookiesText')}
            />
            {form.formState.errors.cookiesText && (
              <p className="text-sm text-destructive">{form.formState.errors.cookiesText.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="add-account-proxy">Proxy (optional)</Label>
            <select
              id="add-account-proxy"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              aria-label="Proxy"
              {...form.register('proxyId')}
            >
              <option value="">None</option>
              {(proxies ?? []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.host}:{p.port}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="add-account-limit">Daily limit (optional)</Label>
            <Input
              id="add-account-limit"
              type="number"
              min={1}
              placeholder="50"
              {...form.register('dailyLimit')}
            />
            {form.formState.errors.dailyLimit && (
              <p className="text-sm text-destructive">{form.formState.errors.dailyLimit.message}</p>
            )}
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isCreating}>
              {isCreating ? 'Creating…' : 'Create account'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
