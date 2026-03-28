import { createFileRoute } from '@tanstack/react-router'
import { Pause, Trash2, Play } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { AddAccountDialog } from '@/components/accounts/AddAccountDialog'
import { useAccounts } from '@/hooks/useAccounts'
import type { Account, AccountStatus } from '@/types'

const statusClassName: Record<AccountStatus, string> = {
  ACTIVE: 'border-transparent bg-green-600 text-white hover:bg-green-600/80',
  PAUSED: 'border-transparent bg-yellow-500 text-white hover:bg-yellow-500/80',
  BANNED: 'border-transparent bg-red-600 text-white hover:bg-red-600/80',
  WARNING: 'border-transparent bg-orange-500 text-white hover:bg-orange-500/80',
}

const getStatusBadge = (status: AccountStatus) => (
  <Badge className={statusClassName[status] ?? 'bg-gray-500'} variant="outline">
    {status}
  </Badge>
)

function AccountsPage() {
  const { accounts, isLoading, deleteAccount, pauseAccount, resumeAccount, createAccountAsync, isCreating } =
    useAccounts()
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [addOpen, setAddOpen] = useState(false)

  const handleConfirmDelete = () => {
    if (deleteId) {
      deleteAccount(deleteId)
      setDeleteId(null)
    }
  }

  if (isLoading) {
    return (
      <div className="text-muted-foreground" role="status" aria-live="polite">
        Loading accounts…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Accounts</h1>
        <Button type="button" onClick={() => setAddOpen(true)}>
          Add Account
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Platform</TableHead>
            <TableHead scope="col">Username</TableHead>
            <TableHead scope="col">Status</TableHead>
            <TableHead scope="col">Health</TableHead>
            <TableHead scope="col">Comments Today</TableHead>
            <TableHead scope="col">Last Used</TableHead>
            <TableHead scope="col">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {(accounts ?? []).map((account: Account) => (
            <TableRow key={account.id}>
              <TableCell className="font-medium">{account.platform}</TableCell>
              <TableCell>{account.username}</TableCell>
              <TableCell>{getStatusBadge(account.status)}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <div
                    className="h-2 w-20 rounded-full bg-gray-200 dark:bg-gray-700"
                    role="progressbar"
                    aria-valuenow={account.health}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Health ${account.health}%`}
                  >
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
                  {account.status === 'ACTIVE' && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      aria-label={`Pause ${account.username}`}
                      onClick={() => pauseAccount(account.id)}
                    >
                      <Pause className="h-4 w-4" aria-hidden />
                    </Button>
                  )}
                  {account.status === 'PAUSED' && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      aria-label={`Resume ${account.username}`}
                      onClick={() => resumeAccount(account.id)}
                    >
                      {/* You can use a Play icon here if available, else just text */}
                      <Play />
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    aria-label={`Delete ${account.username}`}
                    onClick={() => setDeleteId(account.id)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <AddAccountDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onCreate={(payload) => createAccountAsync(payload)}
        isCreating={isCreating}
      />

      <Dialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Delete account?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. The account will be removed from the system.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={handleConfirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export const Route = createFileRoute('/accounts')({
  component: AccountsPage,
})
