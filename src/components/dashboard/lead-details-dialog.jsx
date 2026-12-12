import { useEffect, useState } from 'react'
import {
  CalendarDays,
  Copy,
  ExternalLink,
  Flame,
  Hash,
  MessageSquareText,
  Trash2,
} from 'lucide-react'
import { PRIORITIES, STATUS_OPTIONS, STATUSES } from '../../lib/constants'
import { formatFullDateTime } from '../../lib/date'
import { copyText } from '../../lib/csv'
import { cn, getInitials } from '../../lib/utils'
import { useApp } from '../../store/AppContext'
import { useToast } from '../ui/toast'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'
import { Switch } from '../ui/switch'
import { HotBadge, PriorityBadge, SourceTypeBadge, StatusBadge } from '../shared/badges'

export function LeadDetailsDialog({
  lead,
  open,
  onOpenChange,
  onStatusChange,
  onToggleHot,
  onDelete,
}) {
  const { sources } = useApp()
  const toast = useToast()
  const [deleteArmed, setDeleteArmed] = useState(false)

  useEffect(() => {
    setDeleteArmed(false)
  }, [lead?.id, open])

  if (!lead) return null

  const source = sources.find((item) => item.id === lead.sourceId)
  const priority = PRIORITIES[lead.priority] ?? PRIORITIES.medium
  const status = STATUSES[lead.status] ?? STATUSES.new

  const handleCopy = async () => {
    try {
      await copyText(lead.message)
      toast.success('Сообщение скопировано', 'Текст лида в буфере обмена.')
    } catch {
      toast.error('Не удалось скопировать', 'Попробуйте выделить текст вручную.')
    }
  }

  const handleDelete = () => {
    if (!deleteArmed) {
      setDeleteArmed(true)
      return
    }
    onDelete(lead)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cherry/25 bg-cherry/10 text-sm font-semibold text-cherry-soft">
              {getInitials(lead.name)}
            </span>
            <div className="min-w-0">
              <DialogTitle className="text-base">{lead.name}</DialogTitle>
              <DialogDescription>
                {lead.handle} · {lead.sourceName}
              </DialogDescription>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <StatusBadge status={lead.status} />
                <PriorityBadge priority={lead.priority} />
                {lead.hot ? <HotBadge /> : null}
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="rounded-xl border border-line bg-surface/60 p-3.5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">
              Текст сообщения
            </p>
            <Button
              variant="ghost"
              size="xs"
              onClick={handleCopy}
              title="Скопировать сообщение"
            >
              <Copy size={12} />
              Копировать
            </Button>
          </div>
          <p className="whitespace-pre-wrap text-[13px] leading-6 text-ink/90">
            {lead.message}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="rounded-lg border border-line/80 bg-white/[0.015] p-3">
            <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.06em] text-muted">
              <MessageSquareText size={11} />
              Источник
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <p className="text-xs font-medium text-ink/90">
                {lead.sourceName}
              </p>
              <SourceTypeBadge type={lead.sourceType} />
            </div>
            {source?.url ? (
              <a
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-[11px] text-cherry-soft transition-colors hover:text-ink"
              >
                Открыть источник
                <ExternalLink size={10} />
              </a>
            ) : (
              <p className="mt-2 text-[10px] text-muted">
                Ссылка недоступна
              </p>
            )}
          </div>

          <div className="rounded-lg border border-line/80 bg-white/[0.015] p-3">
            <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.06em] text-muted">
              <Hash size={11} />
              Ключевое слово
            </p>
            <p className="mt-1.5 text-xs font-medium text-ink/90">
              {lead.keyword}
            </p>
            <p className="mt-2 text-[10px] text-muted">
              Приоритет: {priority.label}
            </p>
          </div>

          <div className="rounded-lg border border-line/80 bg-white/[0.015] p-3">
            <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.06em] text-muted">
              <CalendarDays size={11} />
              Дата находки
            </p>
            <p className="mt-1.5 text-xs font-medium text-ink/90">
              {formatFullDateTime(lead.createdAt)}
            </p>
          </div>

          <div className="rounded-lg border border-line/80 bg-white/[0.015] p-3">
            <p className="text-[10px] uppercase tracking-[0.06em] text-muted">
              Текущий статус
            </p>
            <p className="mt-1.5 flex items-center gap-2 text-xs font-medium text-ink/90">
              <span className={cn('h-1.5 w-1.5 rounded-full', status.dot)} />
              {status.label}
            </p>
            <p className="mt-2 text-[10px] text-muted">
              {status.description}
            </p>
          </div>
        </div>

        <div>
          <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.08em] text-muted">
            Изменить статус
          </p>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {STATUS_OPTIONS.map((option) => {
              const active = option.value === lead.status
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onStatusChange(lead, option.value)}
                  className={cn(
                    'flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-[11px] font-medium transition-all',
                    active
                      ? 'border-cherry/50 bg-cherry/10 text-cherry-soft'
                      : 'border-line bg-transparent text-muted hover:border-cherry/25 hover:bg-white/[0.03] hover:text-ink',
                  )}
                >
                  <span
                    className={cn('h-1.5 w-1.5 rounded-full', option.dot)}
                  />
                  {option.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface/50 px-3.5 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cherry/25 bg-cherry/10 text-cherry-soft">
              <Flame size={15} className={lead.hot ? 'fill-cherry-soft' : ''} />
            </span>
            <div>
              <p className="text-xs font-medium text-ink">Горячий лид</p>
              <p className="text-[10px] text-muted">
                Высокий приоритет для первого контакта
              </p>
            </div>
          </div>
          <Switch
            checked={lead.hot}
            onCheckedChange={(value) => onToggleHot(lead, value)}
            aria-label="Горячий лид"
          />
        </div>

        <DialogFooter className="justify-between sm:justify-between">
          <Button
            variant={deleteArmed ? 'danger' : 'ghost'}
            size="sm"
            onClick={handleDelete}
            onBlur={() => setDeleteArmed(false)}
            className={cn(
              !deleteArmed && 'text-muted hover:text-cherry-soft',
            )}
          >
            <Trash2 size={13} />
            {deleteArmed ? 'Подтвердить удаление' : 'Удалить лид'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Закрыть
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
