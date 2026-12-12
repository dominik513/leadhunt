import { useEffect, useState } from 'react'
import {
  ExternalLink,
  Globe2,
  MessageCircle,
  MessagesSquare,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import {
  SOURCE_TYPE_OPTIONS,
  SOURCE_TYPES,
} from '../../lib/constants'
import { isLikelyUrl, normalizeUrl } from '../../lib/utils'
import { useApp } from '../../store/AppContext'
import { useToast } from '../ui/toast'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'
import { FieldError, Input, Label, Select } from '../ui/input'
import { Switch } from '../ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table'
import { SourceTypeBadge } from '../shared/badges'
import { EmptyState } from '../shared/empty-state'
import { ConfirmDialog } from '../shared/confirm-dialog'

const TYPE_ICONS = {
  chat: MessageCircle,
  forum: MessagesSquare,
  social: Globe2,
}

function SourceFormDialog({
  open,
  onOpenChange,
  editing,
  existingSources,
  onSubmit,
}) {
  const [form, setForm] = useState({
    name: '',
    url: '',
    type: 'chat',
    active: true,
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!open) return
    setForm(
      editing
        ? {
            name: editing.name,
            url: editing.url,
            type: editing.type,
            active: editing.active,
          }
        : { name: '', url: '', type: 'chat', active: true },
    )
    setErrors({})
  }, [open, editing])

  const set = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    const name = form.name.trim()
    if (!name) nextErrors.name = 'Укажите название источника.'
    if (
      existingSources.some(
        (source) =>
          source.name.toLowerCase() === name.toLowerCase() &&
          source.id !== editing?.id,
      )
    ) {
      nextErrors.name = 'Источник с таким названием уже существует.'
    }
    if (!form.url.trim()) {
      nextErrors.url = 'Добавьте ссылку на источник.'
    } else if (!isLikelyUrl(form.url)) {
      nextErrors.url = 'Похоже, ссылка указана неверно. Пример: t.me/channel.'
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }
    onSubmit({
      name,
      url: normalizeUrl(form.url),
      type: form.type,
      active: form.active,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editing ? 'Редактировать источник' : 'Новый источник'}
          </DialogTitle>
          <DialogDescription>
            В демо-версии источник — это запись в настройках, а не реальное
            подключение. Симуляция использует активные источники для генерации
            лидов.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <Label htmlFor="source-name" required>
              Название
            </Label>
            <Input
              id="source-name"
              value={form.name}
              onChange={(event) => set('name', event.target.value)}
              placeholder="Например, Фриланс-чат PRO"
              autoFocus
            />
            <FieldError>{errors.name}</FieldError>
          </div>
          <div>
            <Label htmlFor="source-url" required>
              Ссылка
            </Label>
            <Input
              id="source-url"
              value={form.url}
              onChange={(event) => set('url', event.target.value)}
              placeholder="https://t.me/channel"
            />
            <FieldError>{errors.url}</FieldError>
          </div>
          <div>
            <Label htmlFor="source-type">Тип</Label>
            <Select
              id="source-type"
              value={form.type}
              onChange={(event) => set('type', event.target.value)}
            >
              {SOURCE_TYPE_OPTIONS.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </Select>
            <p className="mt-1.5 text-[10px] leading-4 text-muted">
              {SOURCE_TYPES[form.type]?.description}
            </p>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface/50 px-3.5 py-2.5">
            <div>
              <p className="text-xs font-medium text-ink">
                Источник активен
              </p>
              <p className="text-[10px] text-muted">
                Участвует в симуляции поиска
              </p>
            </div>
            <Switch
              checked={form.active}
              onCheckedChange={(value) => set('active', value)}
              aria-label="Источник активен"
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Отмена
            </Button>
            <Button type="submit" size="sm">
              {editing ? 'Сохранить' : 'Добавить источник'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function SourcesSection() {
  const { sources, addSource, updateSource, deleteSource } = useApp()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const activeCount = sources.filter((source) => source.active).length

  const openCreate = () => {
    setEditing(null)
    setOpen(true)
  }

  const openEdit = (source) => {
    setEditing(source)
    setOpen(true)
  }

  const handleSubmit = (draft) => {
    if (editing) {
      updateSource(editing.id, draft)
      toast.success('Источник обновлён', draft.name)
    } else {
      addSource(draft)
      toast.success('Источник добавлен', draft.name)
    }
  }

  const handleToggle = (source, active) => {
    updateSource(source.id, { active })
    toast.success(
      active ? 'Источник активирован' : 'Источник поставлен на паузу',
      active
        ? `${source.name} снова участвует в поиске.`
        : `${source.name} не будет использоваться в симуляции.`,
    )
  }

  const handleDelete = () => {
    if (!deleteTarget) return
    deleteSource(deleteTarget.id)
    toast.success('Источник удалён', deleteTarget.name)
    setDeleteTarget(null)
  }

  return (
    <>
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold tracking-tight text-ink">
                Источники
              </h2>
              <Badge>{sources.length}</Badge>
              <Badge className="border-success/25 bg-success/[0.07] text-success">
                {activeCount} активны
              </Badge>
            </div>
            <p className="mt-1 text-xs text-muted">
              Площадки, которые система мониторит в демонстрационном режиме
            </p>
          </div>
          <Button size="sm" onClick={openCreate}>
            <Plus size={14} />
            Добавить источник
          </Button>
        </div>

        {sources.length ? (
          <div className="border-t border-line/70">
            <Table className="min-w-[700px]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5">Источник</TableHead>
                  <TableHead className="w-[130px]">Тип</TableHead>
                  <TableHead className="w-[190px]">Статус</TableHead>
                  <TableHead className="w-[110px] pr-5 text-right">
                    Действия
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sources.map((source) => {
                  const Icon = TYPE_ICONS[source.type] ?? MessageCircle
                  return (
                    <TableRow key={source.id}>
                      <TableCell className="pl-5">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line bg-white/[0.025] text-cherry-soft">
                            <Icon size={13} />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[12.5px] font-medium text-ink/90">
                              {source.name}
                            </p>
                            <a
                              href={source.url}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-0.5 inline-flex max-w-[260px] items-center gap-1 truncate text-[10px] text-muted transition-colors hover:text-cherry-soft"
                            >
                              {source.url.replace(/^https?:\/\//, '')}
                              <ExternalLink size={9} className="shrink-0" />
                            </a>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <SourceTypeBadge type={source.type} />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={source.active}
                            onCheckedChange={(value) =>
                              handleToggle(source, value)
                            }
                            aria-label={`${source.active ? 'Поставить на паузу' : 'Активировать'} ${source.name}`}
                          />
                          <span
                            className={
                              source.active
                                ? 'text-[11px] text-success'
                                : 'text-[11px] text-muted'
                            }
                          >
                            {source.active ? 'Активен' : 'Пауза'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="pr-5">
                        <div className="flex items-center justify-end gap-0.5">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => openEdit(source)}
                            title="Редактировать"
                            aria-label={`Редактировать ${source.name}`}
                          >
                            <Pencil size={13} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setDeleteTarget(source)}
                            title="Удалить"
                            aria-label={`Удалить ${source.name}`}
                            className="hover:text-cherry-soft"
                          >
                            <Trash2 size={13} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="border-t border-line/70">
            <EmptyState
              icon={Globe2}
              title="Источников пока нет"
              description="Добавьте хотя бы одну площадку, чтобы запускать симуляцию поиска лидов."
              compact
              action={
                <Button size="sm" onClick={openCreate}>
                  <Plus size={14} />
                  Добавить источник
                </Button>
              }
            />
          </div>
        )}
      </Card>

      <SourceFormDialog
        open={open}
        onOpenChange={setOpen}
        editing={editing}
        existingSources={sources}
        onSubmit={handleSubmit}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(value) => !value && setDeleteTarget(null)}
        title="Удалить источник?"
        description={`«${deleteTarget?.name ?? ''}» будет удалён из настроек. Уже найденные лиды останутся в базе с прежним названием источника.`}
        confirmLabel="Удалить"
        onConfirm={handleDelete}
      />
    </>
  )
}
