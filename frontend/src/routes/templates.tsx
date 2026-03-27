import { createFileRoute } from '@tanstack/react-router'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { useTemplates } from '@/hooks/useTemplates'
import type { Platform, Template } from '@/types'

function TemplatesPage() {
  const previewContent = (content: string, max = 80) => {
    const t = content.replace(/\s+/g, ' ').trim()
    return t.length <= max ? t : `${t.slice(0, max)}…`
  }

  const {
    templates,
    isLoading,
    createTemplateAsync,
    updateTemplateAsync,
    deleteTemplate,
    isCreating,
    isUpdating,
  } = useTemplates()

  const [editorOpen, setEditorOpen] = useState(false)
  const [editing, setEditing] = useState<Template | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [content, setContent] = useState('')
  const [variablesText, setVariablesText] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [platform, setPlatform] = useState<'' | Platform>('')

  const openCreate = () => {
    setEditing(null)
    setName('')
    setContent('')
    setVariablesText('')
    setIsActive(true)
    setPlatform('')
    setEditorOpen(true)
  }

  const openEdit = (t: Template) => {
    setEditing(t)
    setName(t.name)
    setContent(t.content)
    setVariablesText(
      t.variables !== undefined && t.variables !== null
        ? JSON.stringify(t.variables, null, 2)
        : '',
    )
    setIsActive(t.isActive)
    setPlatform(t.platform ?? '')
    setEditorOpen(true)
  }

  const handleSave = async () => {
    let variables: Record<string, unknown> | undefined
    const vt = variablesText.trim()
    if (vt) {
      try {
        const parsed = JSON.parse(vt) as unknown
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
          throw new Error('variables must be a JSON object')
        }
        variables = parsed as Record<string, unknown>
      } catch {
        toast.error('Variables must be valid JSON object')
        return
      }
    }

    const payload: Record<string, unknown> = {
      name: name.trim(),
      content,
      isActive,
    }
    if (variables !== undefined) payload.variables = variables
    const pl = platform
    if (pl) payload.platform = pl

    try {
      if (editing) {
        await updateTemplateAsync({ id: editing.id, payload })
      } else {
        await createTemplateAsync(payload)
      }
      setEditorOpen(false)
    } catch {
      /* toast from hook */
    }
  }

  if (isLoading) {
    return (
      <div className="text-muted-foreground" role="status" aria-live="polite">
        Loading templates…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Templates</h1>
        <Button type="button" onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" aria-hidden />
          New template
        </Button>
      </div>

      {templates.length === 0 ? (
        <p className="text-muted-foreground">No templates. Create one to use in jobs.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Name</TableHead>
              <TableHead scope="col">Platform</TableHead>
              <TableHead scope="col">Active</TableHead>
              <TableHead scope="col">Uses</TableHead>
              <TableHead scope="col">Preview</TableHead>
              <TableHead scope="col">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {templates.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="font-medium">{t.name}</TableCell>
                <TableCell>{t.platform ?? '—'}</TableCell>
                <TableCell>
                  <Badge variant={t.isActive ? 'default' : 'secondary'}>
                    {t.isActive ? 'Yes' : 'No'}
                  </Badge>
                </TableCell>
                <TableCell>{t.useCount}</TableCell>
                <TableCell className="max-w-xs text-xs text-muted-foreground">
                  {previewContent(t.content)}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      aria-label={`Edit ${t.name}`}
                      onClick={() => openEdit(t)}
                    >
                      <Pencil className="h-4 w-4" aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      aria-label={`Delete ${t.name}`}
                      onClick={() => setDeleteId(t.id)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit template' : 'New template'}</DialogTitle>
            <DialogDescription>
              Comment body supports variables; optional JSON for variables metadata.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tmpl-name">Name</Label>
              <Input id="tmpl-name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tmpl-content">Content</Label>
              <Textarea
                id="tmpl-content"
                rows={8}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tmpl-vars">Variables (JSON object, optional)</Label>
              <Textarea
                id="tmpl-vars"
                className="font-mono text-xs"
                rows={4}
                value={variablesText}
                onChange={(e) => setVariablesText(e.target.value)}
                placeholder='{"key": "value"}'
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="tmpl-active"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4"
                aria-label="Template active"
              />
              <Label htmlFor="tmpl-active" className="font-normal">
                Active
              </Label>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tmpl-platform">Platform (optional)</Label>
              <select
                id="tmpl-platform"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                aria-label="Platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as '' | Platform)}
              >
                <option value="">Any</option>
                <option value="FACEBOOK">FACEBOOK</option>
                <option value="TIKTOK">TIKTOK</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setEditorOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              disabled={!name.trim() || !content || isCreating || isUpdating}
            >
              {editing ? 'Save' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteId !== null} onOpenChange={(o) => !o && setDeleteId(null)}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Delete template?</DialogTitle>
            <DialogDescription>This cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                if (deleteId) deleteTemplate(deleteId)
                setDeleteId(null)
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export const Route = createFileRoute('/templates')({
  component: TemplatesPage,
})
