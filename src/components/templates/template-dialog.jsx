import { useEffect, useRef, useState } from 'react'
import { Braces, Eye } from 'lucide-react'
import {
  TEMPLATE_CATEGORIES,
  TEMPLATE_CATEGORY_OPTIONS,
  TEMPLATE_VARIABLES,
} from '../../lib/constants'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'
import { FieldError, Input, Label, Select, Textarea } from '../ui/input'
import { substituteVariables } from './template-text'

export function TemplateDialog({
  open,
  onOpenChange,
  editing,
  onSubmit,
}) {
  const [form, setForm] = useState({
    title: '',
    category: 'first',
    content: '',
  })
  const [errors, setErrors] = useState({})
  const textareaRef = useRef(null)

  useEffect(() => {
    if (!open) return
    setForm(
      editing
        ? {
            title: editing.title,
            category: editing.category,
            content: editing.content,
          }
        : { title: '', category: 'first', content: '' },
    )
    setErrors({})
  }, [open, editing])

  const set = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const insertVariable = (token) => {
    const element = textareaRef.current
    const start = element?.selectionStart ?? form.content.length
    const end = element?.selectionEnd ?? form.content.length
    const nextContent =
      form.content.slice(0, start) + token + form.content.slice(end)
    set('content', nextContent)
    window.requestAnimationFrame(() => {
      if (!element) return
      element.focus()
      element.setSelectionRange(start + token.length, start + token.length)
    })
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.title.trim()) nextErrors.title = 'Название обязательно.'
    if (!form.content.trim()) nextErrors.content = 'Добавьте текст шаблона.'
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }
    onSubmit({
      title: form.title.trim(),
      category: form.category,
      content: form.content.trim(),
    })
    onOpenChange(false)
  }

  const preview = substituteVariables(form.content)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {editing ? 'Редактировать шаблон' : 'Новый шаблон сообщения'}
          </DialogTitle>
          <DialogDescription>
            Используйте переменные, чтобы персонализировать сообщение под
            каждого лида. Значения подставляются вручную при отправке.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_200px]">
            <div>
              <Label htmlFor="template-title" required>
                Название
              </Label>
              <Input
                id="template-title"
                value={form.title}
                onChange={(event) => set('title', event.target.value)}
                placeholder="Например, Первое обращение — тёплый лид"
                autoFocus
              />
              <FieldError>{errors.title}</FieldError>
            </div>
            <div>
              <Label htmlFor="template-category">Категория</Label>
              <Select
                id="template-category"
                value={form.category}
                onChange={(event) => set('category', event.target.value)}
              >
                {TEMPLATE_CATEGORY_OPTIONS.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <Label htmlFor="template-content" required className="mb-0">
                Текст сообщения
              </Label>
              <span className="text-[10px] text-muted/70">
                {form.content.length} симв.
              </span>
            </div>
            <Textarea
              ref={textareaRef}
              id="template-content"
              rows={7}
              value={form.content}
              onChange={(event) => set('content', event.target.value)}
              placeholder="Здравствуйте, {имя}! Увидели ваш запрос…"
              className="min-h-[150px]"
            />
            <FieldError>{errors.content}</FieldError>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-[10px] text-muted">
              <Braces size={11} />
              Вставить переменную:
            </span>
            {TEMPLATE_VARIABLES.map((variable) => (
              <button
                key={variable.token}
                type="button"
                onClick={() => insertVariable(variable.token)}
                className="rounded-md border border-line bg-white/[0.025] px-1.5 py-0.5 font-mono text-[10px] text-cherry-soft transition-colors hover:border-cherry/35 hover:bg-cherry/10"
                title={`Вставить ${variable.token}`}
              >
                {variable.token}
              </button>
            ))}
          </div>

          <div>
            <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.08em] text-muted">
              <Eye size={11} />
              Предпросмотр с тестовыми данными
            </p>
            <div
              className={cn(
                'min-h-[80px] rounded-lg border border-line bg-surface/50 px-3 py-2.5 text-xs leading-5',
                form.content ? 'text-ink/80' : 'text-muted/50',
              )}
            >
              {form.content
                ? preview
                : 'Здесь появится текст сообщения с подставленными значениями.'}
            </div>
          </div>

          <p className="text-[10px] leading-4 text-muted">
            {TEMPLATE_CATEGORIES[form.category]?.description}
          </p>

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
              {editing ? 'Сохранить изменения' : 'Создать шаблон'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
