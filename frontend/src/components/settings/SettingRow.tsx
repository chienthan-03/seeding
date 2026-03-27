import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { TableCell, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import type { AppSetting } from '@/types/settings'

const isSensitiveKey = (key: string) =>
  /api_key|token|secret|password|private|auth/i.test(key)

const formatSettingValue = (v: unknown): string => {
  if (v === null || v === undefined) return ''
  if (typeof v === 'object') return JSON.stringify(v, null, 2)
  return String(v)
}

const parseSettingInput = (s: string): unknown => {
  const t = s.trim()
  if (t === '') return ''
  try {
    if (t.startsWith('{') || t.startsWith('[')) return JSON.parse(t) as unknown
  } catch {
    return t
  }
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t)
  if (t === 'true') return true
  if (t === 'false') return false
  return t
}

type SettingRowProps = {
  row: AppSetting
  onSave: (key: string, value: unknown, description?: string) => Promise<void>
  isSaving: boolean
}

export const SettingRow = ({ row, onSave, isSaving }: SettingRowProps) => {
  const [valueText, setValueText] = useState(() => formatSettingValue(row.value))
  const [desc, setDesc] = useState(row.description ?? '')
  const [revealed, setRevealed] = useState(false)
  const sensitive = isSensitiveKey(row.key)
  const multiline = typeof row.value === 'object' && row.value !== null

  const handleSave = async () => {
    const value = parseSettingInput(valueText)
    await onSave(row.key, value, desc.trim() || undefined)
  }

  const inputId = `setting-val-${row.key}`
  const descId = `setting-desc-${row.key}`

  return (
    <TableRow>
      <TableCell className="align-top font-mono text-xs">{row.key}</TableCell>
      <TableCell className="max-w-xs align-top text-xs text-muted-foreground">
        {row.description ?? '—'}
      </TableCell>
      <TableCell className="align-top">
        <div className="space-y-2">
          {multiline ? (
            <Textarea
              id={inputId}
              className="min-h-[100px] font-mono text-xs"
              value={valueText}
              onChange={(e) => setValueText(e.target.value)}
              aria-label={`Value for ${row.key}`}
            />
          ) : (
            <div className="flex gap-2">
              <Input
                id={inputId}
                type={sensitive && !revealed ? 'password' : 'text'}
                value={valueText}
                onChange={(e) => setValueText(e.target.value)}
                className="font-mono text-sm"
                autoComplete="off"
                aria-label={`Value for ${row.key}`}
              />
              {sensitive && (
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  aria-label={revealed ? 'Hide value' : 'Show value'}
                  onClick={() => setRevealed((r) => !r)}
                >
                  {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              )}
            </div>
          )}
          <div className="space-y-1">
            <Label htmlFor={descId} className="text-xs text-muted-foreground">
              Description (optional)
            </Label>
            <Input
              id={descId}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="text-sm"
              aria-label={`Description for ${row.key}`}
            />
          </div>
          <Button type="button" size="sm" onClick={handleSave} disabled={isSaving}>
            Save
          </Button>
        </div>
      </TableCell>
    </TableRow>
  )
}
