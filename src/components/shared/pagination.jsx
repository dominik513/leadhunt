import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../../lib/utils'
import { pluralize } from '../../lib/utils'

function getPageItems(page, pageCount) {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1)
  }
  if (page <= 4) return [1, 2, 3, 4, 5, 'end-ellipsis', pageCount]
  if (page >= pageCount - 3) {
    return [
      1,
      'start-ellipsis',
      pageCount - 4,
      pageCount - 3,
      pageCount - 2,
      pageCount - 1,
      pageCount,
    ]
  }
  return [1, 'start-ellipsis', page - 1, page, page + 1, 'end-ellipsis', pageCount]
}

export function Pagination({
  page,
  pageCount,
  total,
  pageSize,
  onPageChange,
  className,
}) {
  if (!total) return null
  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  const items = getPageItems(page, pageCount)

  return (
    <div
      className={cn(
        'flex flex-col gap-3 border-t border-line/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <p className="text-[11px] text-muted">
        Показано{' '}
        <span className="font-medium text-ink/90">
          {from}–{to}
        </span>{' '}
        из <span className="font-medium text-ink/90">{total}</span>{' '}
        {pluralize(total, 'лида', 'лидов', 'лидов')}
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="flex h-7 w-7 items-center justify-center rounded-md border border-line text-muted transition-colors hover:bg-white/5 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Предыдущая страница"
        >
          <ChevronLeft size={14} />
        </button>
        {items.map((item) =>
          typeof item === 'number' ? (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              className={cn(
                'h-7 min-w-7 rounded-md border px-1.5 text-[11px] font-medium transition-colors',
                item === page
                  ? 'border-cherry bg-cherry text-white'
                  : 'border-line text-muted hover:bg-white/5 hover:text-ink',
              )}
              aria-current={item === page ? 'page' : undefined}
            >
              {item}
            </button>
          ) : (
            <span
              key={item}
              className="flex h-7 w-5 items-center justify-center text-xs text-muted"
            >
              …
            </span>
          ),
        )}
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount}
          className="flex h-7 w-7 items-center justify-center rounded-md border border-line text-muted transition-colors hover:bg-white/5 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Следующая страница"
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  )
}
