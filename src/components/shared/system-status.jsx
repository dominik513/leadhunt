import { cn } from '../../lib/utils'

export function SystemStatusPill({ configured = true, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] font-medium',
        configured
          ? 'border-success/20 bg-success/[0.06] text-success'
          : 'border-warning/25 bg-warning/[0.07] text-warning',
        className,
      )}
    >
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full lh-status-dot',
          configured ? 'bg-success' : 'bg-warning',
        )}
      />
      {configured ? 'Система активна' : 'Требуется настройка'}
    </span>
  )
}

export function SystemPanel({ configured, activeSources, className }) {
  return (
    <div
      className={cn(
        'rounded-xl border border-line bg-surface/70 p-3',
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <span
          className={cn(
            'lh-status-dot h-1.5 w-1.5 rounded-full',
            configured ? 'bg-success' : 'bg-warning',
          )}
        />
        <p className="text-[11px] font-medium text-ink">
          {configured ? 'Все системы работают' : 'Требуется настройка'}
        </p>
      </div>
      <p className="mt-1 pl-3.5 text-[10px] leading-4 text-muted">
        {configured
          ? `${activeSources} источников на мониторинге`
          : 'Добавьте ключевые слова и активный источник'}
      </p>
    </div>
  )
}
