import { useEffect, useMemo, useState } from 'react'
import { Copy, Pencil, Plus, Search, Trash2, Braces } from 'lucide-react'
import {
  TEMPLATE_CATEGORIES,
  TEMPLATE_CATEGORY_OPTIONS,
  TEMPLATE_VARIABLES,
} from '../lib/constants'
import { formatDate } from '../lib/date'
import { copyText } from '../lib/csv'
import { useApp } from '../store/AppContext'
import { useToast } from '../components/ui/toast'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { PageHeader } from '../components/shared/page-header'
import { CategoryBadge } from '../components/shared/badges'
import { EmptyState } from '../components/shared/empty-state'
import { ConfirmDialog } from '../components/shared/confirm-dialog'
import { TemplateDialog } from '../components/templates/template-dialog'
import { TemplateText } from '../components/templates/template-text'

function TemplateCard({ template, onEdit, onDelete, onCopy }) {
  return (
    <Card className="group flex flex-col overflow-hidden p-4 transition-colors duration-200 hover:border-cherry/30">
      <div className="flex items-start justify-between gap-2">
        <CategoryBadge category={template.category} />
        <div className="flex items-center gap-0.5 opacity-80 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onEdit(template)}
            title="Редактировать"
            aria-label={`Редактировать ${template.title}`}
          >
            <Pencil size={12} />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onDelete(template)}
            title="Удалить"
            aria-label={`Удалить ${template.title}`}
            className="hover:text-cherry-soft"
          >
            <Trash2 size={12} />
          </Button>
        </div>
      </div>

      <h3 className="mt-3 text-[13px] font-semibold leading-5 text-ink">
        {template.title}
      </h3>
      <p className="mt-2 line-clamp-4 min-h-[80px] text-[11.5px] leading-5 text-muted">
        <TemplateText text={template.content} />
      </p>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/60 pt-3">
        <span className="text-[10px] text-muted/80">
          Обновлён {formatDate(template.updatedAt, { withYear: true })}
        </span>
        <Button
          variant="secondary"
          size="xs"
          onClick={() => onCopy(template)}
        >
          <Copy size={11} />
          Копировать
        </Button>
      </div>
    </Card>
  )
}

export function TemplatesPage() {
  const { templates, addTemplate, updateTemplate, deleteTemplate } = useApp()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const counts = useMemo(() => {
    const base = { all: templates.length }
    TEMPLATE_CATEGORY_OPTIONS.forEach((item) => {
      base[item.value] = templates.filter(
        (template) => template.category === item.value,
      ).length
    })
    return base
  }, [templates])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return templates
      .filter((template) => {
        if (category !== 'all' && template.category !== category) return false
        if (!query) return true
        return `${template.title} ${template.content}`
          .toLowerCase()
          .includes(query)
      })
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
  }, [templates, search, category])

  const openCreate = () => {
    setEditing(null)
    setDialogOpen(true)
  }

  const openEdit = (template) => {
    setEditing(template)
    setDialogOpen(true)
  }

  const handleSubmit = (draft) => {
    if (editing) {
      updateTemplate(editing.id, draft)
      toast.success('Шаблон обновлён', draft.title)
    } else {
      addTemplate(draft)
      toast.success('Шаблон создан', draft.title)
    }
  }

  const handleDelete = () => {
    if (!deleteTarget) return
    deleteTemplate(deleteTarget.id)
    toast.success('Шаблон удалён', deleteTarget.title)
    setDeleteTarget(null)
  }

  const handleCopy = async (template) => {
    try {
      await copyText(template.content)
      toast.success('Шаблон скопирован', template.title)
    } catch {
      toast.error(
        'Не удалось скопировать',
        'Попробуйте открыть шаблон и скопировать текст вручную.',
      )
    }
  }

  const filtersActive = Boolean(search.trim() || category !== 'all')

  return (
    <div>
      <PageHeader
        eyebrow="Библиотека"
        title="Шаблоны"
        description="Готовые сообщения для первого контакта, повторных обращений и ответов на вопросы. Переменные автоматически выделяются в тексте."
        actions={
          <Button onClick={openCreate}>
            <Plus size={15} />
            Новый шаблон
          </Button>
        }
      />

      <Card className="mt-6 p-3">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={
                category === 'all'
                  ? 'inline-flex items-center gap-1.5 rounded-lg border border-cherry/40 bg-cherry/10 px-2.5 py-1.5 text-[11px] font-medium text-cherry-soft'
                  : 'inline-flex items-center gap-1.5 rounded-lg border border-transparent px-2.5 py-1.5 text-[11px] font-medium text-muted transition-colors hover:bg-white/[0.04] hover:text-ink'
              }
            >
              Все
              <span className="rounded bg-white/[0.06] px-1 text-[9px] tabular-nums">
                {counts.all}
              </span>
            </button>
            {TEMPLATE_CATEGORY_OPTIONS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setCategory(item.value)}
                className={
                  category === item.value
                    ? 'inline-flex items-center gap-1.5 rounded-lg border border-cherry/40 bg-cherry/10 px-2.5 py-1.5 text-[11px] font-medium text-cherry-soft'
                    : 'inline-flex items-center gap-1.5 rounded-lg border border-transparent px-2.5 py-1.5 text-[11px] font-medium text-muted transition-colors hover:bg-white/[0.04] hover:text-ink'
                }
              >
                {item.label}
                <span className="rounded bg-white/[0.06] px-1 text-[9px] tabular-nums">
                  {counts[item.value] ?? 0}
                </span>
              </button>
            ))}
          </div>
          <div className="relative w-full xl:w-72">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Поиск по названию и тексту…"
              className="pl-9"
              aria-label="Поиск шаблонов"
            />
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-line/60 pt-2.5">
          <span className="mr-1 inline-flex items-center gap-1 text-[10px] text-muted">
            <Braces size={11} />
            Переменные:
          </span>
          {TEMPLATE_VARIABLES.map((variable) => (
            <span
              key={variable.token}
              className="rounded border border-line bg-white/[0.025] px-1.5 py-0.5 font-mono text-[9.5px] text-cherry-soft"
              title={`Подставляется ${variable.label.toLowerCase()}`}
            >
              {variable.token}
            </span>
          ))}
          <span className="ml-auto text-[10px] text-muted/60">
            {filtered.length} из {templates.length}
          </span>
        </div>
      </Card>

      {filtered.length ? (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
              onCopy={handleCopy}
            />
          ))}
        </div>
      ) : (
        <Card className="mt-4">
          {filtersActive ? (
            <EmptyState
              icon={Search}
              title="Шаблоны не найдены"
              description="Попробуйте изменить запрос или выбрать другую категорию."
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSearch('')
                    setCategory('all')
                  }}
                >
                  Сбросить фильтры
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={Braces}
              title="Шаблонов пока нет"
              description="Создайте первый шаблон сообщения, чтобы не тратить время на повторные ответы."
              action={
                <Button size="sm" onClick={openCreate}>
                  <Plus size={14} />
                  Создать шаблон
                </Button>
              }
            />
          )}
        </Card>
      )}

      <TemplateDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(value) => !value && setDeleteTarget(null)}
        title="Удалить шаблон?"
        description={`Шаблон «${deleteTarget?.title ?? ''}» будет удалён из библиотеки. Это действие нельзя отменить.`}
        confirmLabel="Удалить шаблон"
        onConfirm={handleDelete}
      />
    </div>
  )
}
