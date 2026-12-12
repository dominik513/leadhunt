import { cn } from '../../lib/utils'

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  compact = false,
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center px-6 text-center',
        compact ? 'py-10' : 'py-16',
        className,
      )}
    >
      {Icon ? (
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-cherry/[0.07] text-cherry-soft">
          <Icon size={20} strokeWidth={1.8} />
        </div>
      ) : null}
      <h3 className="text-sm font-medium text-ink">{title}</h3>
      {description ? (
        <p className="mt-1.5 max-w-sm text-xs leading-5 text-muted">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
