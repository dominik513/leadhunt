import { FilterX, Search } from 'lucide-react'
import {
  DATE_RANGE_OPTIONS,
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
} from '../../lib/constants'
import { toDateInputValue } from '../../lib/date'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'
import { Input, Label, Select } from '../ui/input'

export function LeadFilters({
  filters,
  onChange,
  onReset,
  sources,
  keywords,
  activeCount,
  className,
}) {
  const set = (key, value) => onChange({ ...filters, [key]: value })
  const todayValue = toDateInputValue(new Date())

  return (
    <div
      className={cn(
        'border-b border-line/70 bg-surface/35 px-4 py-3.5 sm:px-5',
        className,
      )}
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[minmax(200px,1.5fr)_repeat(5,minmax(0,1fr))_auto]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <Input
            value={filters.search}
            onChange={(event) => set('search', event.target.value)}
            placeholder="Поиск по имени и тексту сообщения…"
            className="pl-9"
            aria-label="Поиск лидов"
          />
        </div>

        <Select
          value={filters.sourceId}
          onChange={(event) => set('sourceId', event.target.value)}
          aria-label="Фильтр по источнику"
        >
          <option value="all">Все источники</option>
          {sources.map((source) => (
            <option key={source.id} value={source.id}>
              {source.name}
            </option>
          ))}
        </Select>

        <Select
          value={filters.keyword}
          onChange={(event) => set('keyword', event.target.value)}
          aria-label="Фильтр по ключевому слову"
        >
          <option value="all">Все ключевые слова</option>
          {keywords.map((keyword) => (
            <option key={keyword} value={keyword}>
              {keyword}
            </option>
          ))}
        </Select>

        <Select
          value={filters.status}
          onChange={(event) => set('status', event.target.value)}
          aria-label="Фильтр по статусу"
        >
          <option value="all">Все статусы</option>
          {STATUS_OPTIONS.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </Select>

        <Select
          value={filters.priority}
          onChange={(event) => set('priority', event.target.value)}
          aria-label="Фильтр по приоритету"
        >
          <option value="all">Все приоритеты</option>
          {PRIORITY_OPTIONS.map((priority) => (
            <option key={priority.value} value={priority.value}>
              {priority.label}
            </option>
          ))}
        </Select>

        <Select
          value={filters.dateRange}
          onChange={(event) => set('dateRange', event.target.value)}
          aria-label="Фильтр по дате"
        >
          {DATE_RANGE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        <Button
          variant="secondary"
          size="icon"
          onClick={onReset}
          disabled={activeCount === 0}
          title="Сбросить фильтры"
          aria-label="Сбросить фильтры"
        >
          <FilterX size={15} />
        </Button>
      </div>

      {filters.dateRange === 'custom' ? (
        <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-end">
          <div>
            <Label htmlFor="date-from">С даты</Label>
            <Input
              id="date-from"
              type="date"
              value={filters.dateFrom}
              max={filters.dateTo || todayValue}
              onChange={(event) => set('dateFrom', event.target.value)}
              className="sm:w-44"
            />
          </div>
          <div>
            <Label htmlFor="date-to">По дату</Label>
            <Input
              id="date-to"
              type="date"
              value={filters.dateTo}
              min={filters.dateFrom}
              max={todayValue}
              onChange={(event) => set('dateTo', event.target.value)}
              className="sm:w-44"
            />
          </div>
        </div>
      ) : null}

      {activeCount > 0 ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-muted">
          <span>
            Активных фильтров:{' '}
            <span className="font-medium text-cherry-soft">{activeCount}</span>
          </span>
          <span className="text-line">·</span>
          <button
            type="button"
            onClick={onReset}
            className="text-cherry-soft transition-colors hover:text-ink"
          >
            Сбросить всё
          </button>
        </div>
      ) : null}
    </div>
  )
}
