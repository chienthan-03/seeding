import { createFileRoute } from '@tanstack/react-router'

import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { SettingRow } from '@/components/settings/SettingRow'
import { useSettings } from '@/hooks/useSettings'

function SettingsPage() {
  const { settings, isLoading, upsertSettingAsync, isSaving } = useSettings()

  const handleSave = async (key: string, value: unknown, description?: string) => {
    await upsertSettingAsync({ key, value, description })
  }

  if (isLoading) {
    return (
      <div className="text-muted-foreground" role="status" aria-live="polite">
        Loading settings…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Key/value configuration stored in the database. Sensitive keys use masked inputs by default.
        </p>
      </div>

      {settings.length === 0 ? (
        <p className="text-muted-foreground">No settings found. Run backend seed to add defaults.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Key</TableHead>
              <TableHead scope="col">Description</TableHead>
              <TableHead scope="col">Value</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {settings.map((row) => (
              <SettingRow
                key={`${row.key}-${row.updatedAt}`}
                row={row}
                onSave={handleSave}
                isSaving={isSaving}
              />
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
})
