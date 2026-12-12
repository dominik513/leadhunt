import { Minus, TrendingDown, TrendingUp } from 'lucide-react'
import { cn } from '../../lib/utils'

const ACCENTS = {
  cherry: 'border-cherry/25 bg-cherry/10 text-cherry-soft',
  pink: 'border-cherry-soft/20 bg-cherry-soft/[0.08] text-cherry-soft',
  warning: 'border-warning/20 bg-warning/10 text-warning',
  success: 'border-success/20 bg-success/10 text-success',
}

export function DeltaPill({ value, suffix = '%', neutral = false }) {
  if (value === undefined || value === null) return null
  const isPositive = value > 0
  const isNegative = value < 0
  const Icon = isPositive ? TrendingUp : isNegative ? TrendingDown : Minus
  const label =
    value === 0
      ? '0%'
      : `${isPositive ? '+' : ''}${value}${suffix}`

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium leading-4',
        isPositive && !neutral && 'border-success/25 bg-success/10 text-success',
        isNegative && 'border-cherry/30 bg-cherry/10 text-cherry-soft',
        value === 0 && 'border-white/10 bg-white/[0.03] text-muted',
        neutral && 'border-white/10 bg-white/[0.03] text-muted',
      )}
    >
      <Icon size={10} />
      {label}
    </span>
  )
}

export function KpiCard({
  label,
  value,
  icon: Icon,
  accent = 'cherry',
  delta,
  deltaSuffix = '%',
  hint,
  footer,
  neutralDelta = false,
  className,
}) {
  return (
    <div
      className={cn(
        'group relative rounded-[14px] border border-line bg-card p-4 transition-colors duration-200 hover:border-cherry/30 sm:p-5',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted">{label}</p>
          <p className="mt-2 text-[26px] font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums">
            {value}
          </p>
        </div>
        {Icon ? (
          <div
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-transform duration-200 group-hover:scale-[1.04]',
              ACCENTS[accent] ?? ACCENTS.cherry,
            )}
          >
            <Icon size={17} strokeWidth={1.9} />
          </div>
        ) : null}
      </div>
      <div className="mt-3 flex min-h-[22px] flex-wrap items-center gap-x-2 gap-y-1">
        <DeltaPill
          value={delta}
          suffix={deltaSuffix}
          neutral={neutralDelta}
        />
        {hint ? (
          <span className="text-[11px] leading-4 text-muted">{hint}</span>
        ) : null}
      </div>
      {footer}
    </div>
  )
}
