import { useEffect, useState } from 'react'
import { Flame, Plus } from 'lucide-react'
import {
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  STATUSES,
} from '../../lib/constants'
import { useApp } from '../../store/AppContext'
import { useToast } from '../ui/toast'
import { Button } from '../ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'
import {
  FieldError,
  Input,
  Label,
  Select,
  Textarea,
} from '../ui/input'
import { Switch } from '../ui/switch'

const EMPTY_FORM = {
  name: '',
  handle: '',
  message: '',
  sourceId: '',
  keyword: '',
  priority: 'medium',
  status: 'new',
  hot: false,
}

export function AddLeadDialog({ open, onOpenChange, onAdded }) {
  const { sources, keywords, addLead } = useApp()
  const toast = useToast()
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})

  const defaultSource = sources[0]
  const defaultKeyword = keywords[0]?.word ?? ''

  useEffect(() => {
    if (!open) return
    setForm({
      ...EMPTY_FORM,
      sourceId: defaultSource?.id ?? '',
      keyword: defaultKeyword,
    })
    setErrors({})
  }, [open, defaultSource?.id, defaultKeyword])

  const set = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    if (errors[key]) {
      setErrors((current) => ({ ...current, [key]: undefined }))
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Укажите имя или никнейм лида.'
    if (!form.message.trim())
      nextErrors.message = 'Добавьте текст сообщения, чтобы было понятно, о чём лид.'
    if (!form.sourceId) nextErrors.sourceId = 'Выберите источник.'
    if (!form.keyword.trim()) nextErrors.keyword = 'Укажите ключевое слово.'

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }

    const source = sources.find((item) => item.id === form.sourceId)
    const normalizedHandle = form.handle.trim()
      ? form.handle.trim().startsWith('@')
        ? form.handle.trim()
        : `@${form.handle.trim()}`
      : '—'

    addLead({
      name: form.name.trim(),
      handle: normalizedHandle,
      message: form.message.trim(),
      sourceId: form.sourceId,
      sourceName: source?.name ?? 'Неизвестный источник',
      sourceType: source?.type ?? 'chat',
      keyword: form.keyword.trim(),
      priority: form.priority,
      status: form.status,
      hot: form.hot,
    })

    toast.success(
      'Лид добавлен',
      `«${form.name.trim()}» появился в начале списка на дашборде.`,
    )
    onAdded?.()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Добавить лид</DialogTitle>
          <DialogDescription>
            Занесите потенциального клиента вручную. Лид сразу появится в
            дашборде и аналитике.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="lead-name" required>
                Имя / никнейм
              </Label>
              <Input
                id="lead-name"
                value={form.name}
                onChange={(event) => set('name', event.target.value)}
                placeholder="Например, Анна Соколова"
                autoFocus
              />
              <FieldError>{errors.name}</FieldError>
            </div>
            <div>
              <Label htmlFor="lead-handle">Контакт</Label>
              <Input
                id="lead-handle"
                value={form.handle}
                onChange={(event) => set('handle', event.target.value)}
                placeholder="@username или телефон"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="lead-message" required>
              Текст сообщения
            </Label>
            <Textarea
              id="lead-message"
              rows={4}
              value={form.message}
              onChange={(event) => set('message', event.target.value)}
              placeholder="Что написал потенциальный клиент: задача, контекст, пожелания…"
            />
            <div className="mt-1 flex items-center justify-between gap-2">
              <FieldError>{errors.message}</FieldError>
              <span className="ml-auto text-[10px] text-muted/60">
                {form.message.length} симв.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="lead-source" required>
                Источник
              </Label>
              <Select
                id="lead-source"
                value={form.sourceId}
                onChange={(event) => set('sourceId', event.target.value)}
              >
                <option value="">Выберите источник</option>
                {sources.map((source) => (
                  <option key={source.id} value={source.id}>
                    {source.name}
                    {source.active ? '' : ' (пауза)'}
                  </option>
                ))}
              </Select>
              <FieldError>{errors.sourceId}</FieldError>
            </div>
            <div>
              <Label htmlFor="lead-keyword" required>
                Ключевое слово
              </Label>
              <Input
                id="lead-keyword"
                list="lead-keyword-options"
                value={form.keyword}
                onChange={(event) => set('keyword', event.target.value)}
                placeholder="нужен лендинг"
              />
              <datalist id="lead-keyword-options">
                {keywords.map((keyword) => (
                  <option key={keyword.id} value={keyword.word} />
                ))}
              </datalist>
              <FieldError>{errors.keyword}</FieldError>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="lead-priority">Приоритет</Label>
              <Select
                id="lead-priority"
                value={form.priority}
                onChange={(event) => set('priority', event.target.value)}
              >
                {PRIORITY_OPTIONS.map((priority) => (
                  <option key={priority.value} value={priority.value}>
                    {priority.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="lead-status">Статус</Label>
              <Select
                id="lead-status"
                value={form.status}
                onChange={(event) => set('status', event.target.value)}
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface/50 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-md border border-cherry/25 bg-cherry/10 text-cherry-soft">
                <Flame size={13} className={form.hot ? 'fill-cherry-soft' : ''} />
              </span>
              <div>
                <p className="text-xs font-medium text-ink">Горячий лид</p>
                <p className="text-[10px] text-muted">
                  Отметить как приоритетный контакт
                </p>
              </div>
            </div>
            <Switch
              checked={form.hot}
              onCheckedChange={(value) => set('hot', value)}
              aria-label="Горячий лид"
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
              <Plus size={14} />
              Добавить лид
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
