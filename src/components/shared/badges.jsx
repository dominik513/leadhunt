import { Flame } from 'lucide-react'
import {
  KEYWORD_CATEGORIES,
  PRIORITIES,
  SOURCE_TYPES,
  STATUSES,
} from '../../lib/constants'
import { cn } from '../../lib/utils'
import { Badge } from '../ui/badge'

export function StatusBadge({ status, className, withDot = true }) {
  const meta = STATUSES[status] ?? STATUSES.new
  return (
    <Badge className={cn('border px-2', meta.badge, className)}>
      {withDot ? (
        <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} />
      ) : null}
      {meta.label}
    </Badge>
  )
}

export function PriorityBadge({ priority, className, withDot = true }) {
  const meta = PRIORITIES[priority] ?? PRIORITIES.medium
  return (
    <Badge className={cn('border px-2', meta.badge, className)}>
      {withDot ? (
        <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} />
      ) : null}
      {meta.label}
    </Badge>
  )
}

export function CategoryBadge({ category, className }) {
  const meta = KEYWORD_CATEGORIES[category] ?? KEYWORD_CATEGORIES.direct
  return (
    <Badge className={cn('border px-2', meta.badge, className)}>
      {meta.label}
    </Badge>
  )
}

export function SourceTypeBadge({ type, className }) {
  const meta = SOURCE_TYPES[type] ?? SOURCE_TYPES.chat
  return (
    <Badge className={cn('border px-2', meta.badge, className)}>
      {meta.label}
    </Badge>
  )
}

export function HotBadge({ className }) {
  return (
    <Badge
      className={cn(
        'border-cherry/30 bg-cherry/10 px-1.5 text-cherry-soft',
        className,
      )}
    >
      <Flame size={10} className="fill-cherry-soft" />
      Горячий
    </Badge>
  )
}
