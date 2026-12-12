import { useEffect, useState } from 'react'
import { Hash, Pencil, Plus, Trash2 } from 'lucide-react'
import {
  KEYWORD_CATEGORIES,
  KEYWORD_CATEGORY_OPTIONS,
  PRIORITY_OPTIONS,
} from '../../lib/constants'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table'
import { CategoryBadge, PriorityBadge } from '../shared/badges'
import { EmptyState } from '../shared/empty-state'
import { ConfirmDialog } from '../shared/confirm-dialog'

function KeywordFormDialog({
  open,
  onOpenChange,
  editing,
  existingWords,
  onSubmit,
}) {
  const [form, setForm] = useState({
    word: '',
    category: 'direct',
    priority: 'medium',
  })
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setForm(
      editing
        ? {
            word: editing.word,
            category: editing.category,
            priority: editing.priority,
          }
        : { word: '', category: 'direct', priority: 'medium' },
    )
    setError('')
  }, [open, editing])

  const handleSubmit = (event) => {
    event.preventDefault()
    const word = form.word.trim()
    if (!word) {
      setError('Введите ключевое слово или фразу.')
      return
    }
    const duplicate = existingWords.some(
      (item) =>
        item.word.toLowerCase() === word.toLowerCase() &&
        item.id !== editing?.id,
    )
    if (duplicate) {
      setError('Такое ключевое слово уже есть в списке.')
      return
    }
    onSubmit({ ...form, word })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editing ? 'Редактировать ключевое слово' : 'Новое ключевое слово'}
          </DialogTitle>
          <DialogDescription>
            Система ищет точные фразы и словоформы в сообщениях источников.
            Чем точнее фраза, тем выше качество лидов.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <Label htmlFor="keyword-word" required>
              Слово или фраза
            </Label>
            <Input
              id="keyword-word"
              value={form.word}
              onChange={(event) => {
                setForm((current) => ({ ...current, word: event.target.value }))
                setError('')
              }}
              placeholder="Например, нужен лендинг"
              autoFocus
            />
            <FieldError>{error}</FieldError>
          </div>
          <div>
            <Label htmlFor="keyword-category">Категория</Label>
            <Select
              id="keyword-category"
              value={form.category}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  category: event.target.value,
                }))
              }
            >
              {KEYWORD_CATEGORY_OPTIONS.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </Select>
            <p className="mt-1.5 text-[10px] leading-4 text-muted">
              {KEYWORD_CATEGORIES[form.category]?.description}
            </p>
          </div>
          <div>
            <Label htmlFor="keyword-priority">Приоритет</Label>
            <Select
              id="keyword-priority"
              value={form.priority}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  priority: event.target.value,
                }))
              }
            >
              {PRIORITY_OPTIONS.map((priority) => (
                <option key={priority.value} value={priority.value}>
                  {priority.label}
                </option>
              ))}
            </Select>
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
              {editing ? 'Сохранить' : 'Добавить слово'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function KeywordsSection() {
  const { keywords, addKeyword, updateKeyword, deleteKeyword } = useApp()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const openCreate = () => {
    setEditing(null)
    setOpen(true)
  }

  const openEdit = (keyword) => {
    setEditing(keyword)
    setOpen(true)
  }

  const handleSubmit = (draft) => {
    if (editing) {
      updateKeyword(editing.id, draft)
      toast.success('Ключевое слово обновлено', draft.word)
    } else {
      addKeyword(draft)
      toast.success('Ключевое слово добавлено', draft.word)
    }
  }

  const handleDelete = () => {
    if (!deleteTarget) return
    deleteKeyword(deleteTarget.id)
    toast.success('Ключевое слово удалено', deleteTarget.word)
    setDeleteTarget(null)
  }

  return (
    <>
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold tracking-tight text-ink">
                Ключевые слова
              </h2>
              <Badge>{keywords.length}</Badge>
            </div>
            <p className="mt-1 text-xs text-muted">
              Фразы, по которым система распознаёт потенциальные запросы
            </p>
          </div>
          <Button size="sm" onClick={openCreate}>
            <Plus size={14} />
            Добавить слово
          </Button>
        </div>

        {keywords.length ? (
          <div className="border-t border-line/70">
            <Table className="min-w-[620px]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5">Слово / фраза</TableHead>
                  <TableHead className="w-[170px]">Категория</TableHead>
                  <TableHead className="w-[130px]">Приоритет</TableHead>
                  <TableHead className="w-[110px] pr-5 text-right">
                    Действия
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {keywords.map((keyword) => (
                  <TableRow key={keyword.id}>
                    <TableCell className="pl-5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line bg-white/[0.025] text-muted">
                          <Hash size={13} />
                        </span>
                        <span className="text-[12.5px] font-medium text-ink/90">
                          {keyword.word}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <CategoryBadge category={keyword.category} />
                    </TableCell>
                    <TableCell>
                      <PriorityBadge priority={keyword.priority} />
                    </TableCell>
                    <TableCell className="pr-5">
                      <div className="flex items-center justify-end gap-0.5">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => openEdit(keyword)}
                          title="Редактировать"
                          aria-label={`Редактировать ${keyword.word}`}
                        >
                          <Pencil size={13} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setDeleteTarget(keyword)}
                          title="Удалить"
                          aria-label={`Удалить ${keyword.word}`}
                          className="hover:text-cherry-soft"
                        >
                          <Trash2 size={13} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="border-t border-line/70">
            <EmptyState
              icon={Hash}
              title="Ключевых слов пока нет"
              description="Добавьте первые фразы, чтобы система могла находить лиды в источниках."
              compact
              action={
                <Button size="sm" onClick={openCreate}>
                  <Plus size={14} />
                  Добавить слово
                </Button>
              }
            />
          </div>
        )}
      </Card>

      <KeywordFormDialog
        open={open}
        onOpenChange={setOpen}
        editing={editing}
        existingWords={keywords}
        onSubmit={handleSubmit}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(value) => !value && setDeleteTarget(null)}
        title="Удалить ключевое слово?"
        description={`Фраза «${deleteTarget?.word ?? ''}» перестанет использоваться при поиске. Уже найденные лиды останутся в базе.`}
        confirmLabel="Удалить"
        onConfirm={handleDelete}
      />
    </>
  )
}
