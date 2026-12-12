import { Link } from 'react-router-dom'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Eye,
  Flame,
  Inbox,
  MoreHorizontal,
  SearchX,
} from 'lucide-react'
import { PRIORITIES, STATUS_OPTIONS, STATUSES } from '../../lib/constants'
import { cn, getInitials, truncate } from '../../lib/utils'
import { formatDateTime, formatRelative } from '../../lib/date'
import { EmptyState } from '../shared/empty-state'
import { PriorityBadge, StatusBadge } from '../shared/badges'
import { Button, buttonVariants } from '../ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table'

function SortHeader({ label, column, sort, onSort, className }) {
  const active = sort.key === column
  const Icon = !active ? ArrowUpDown : sort.direction === 'asc' ? ArrowUp : ArrowDown
  return (
    <TableHead className={className}>
      <button
        type="button"
        onClick={() => onSort(column)}
        className={cn(
          'group inline-flex items-center gap-1.5 uppercase tracking-[0.06em] transition-colors hover:text-ink',
          active ? 'text-cherry-soft' : 'text-muted/80',
        )}
      >
        {label}
        <Icon
          size={10}
          className={cn(
            'transition-opacity',
            active ? 'opacity-100' : 'opacity-40 group-hover:opacity-80',
          )}
        />
      </button>
    </TableHead>
  )
}

export function LeadsTable({
  leads,
  sort,
  onSort,
  onView,
  onToggleHot,
  onStatusChange,
  filtersActive,
  onResetFilters,
  onAddLead,
  className,
}) {
  if (!leads.length) {
    return (
      <div className={className}>
        {filtersActive ? (
          <EmptyState
            icon={SearchX}
            title="Ничего не найдено"
            description="Под текущие фильтры не попал ни один лид. Измените условия поиска или сбросьте фильтры."
            action={
              <Button variant="secondary" size="sm" onClick={onResetFilters}>
                Сбросить фильтры
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={Inbox}
            title="Лидов пока нет"
            description="Добавьте лид вручную или запустите симуляцию поиска — найденные лиды появятся здесь автоматически."
            action={
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Button size="sm" onClick={onAddLead}>
                  Добавить лид
                </Button>
                <Link
                  to="/settings"
                  className={buttonVariants({
                    variant: 'secondary',
                    size: 'sm',
                  })}
                >
                  Запустить поиск
                </Link>
              </div>
            }
          />
        )}
      </div>
    )
  }

  return (
    <div className={className}>
      <Table className="min-w-[1120px]">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <SortHeader
              label="Лид"
              column="name"
              sort={sort}
              onSort={onSort}
              className="w-[190px] pl-5"
            />
            <TableHead className="min-w-[240px]">Сообщение</TableHead>
            <SortHeader
              label="Источник"
              column="sourceName"
              sort={sort}
              onSort={onSort}
              className="w-[170px]"
            />
            <SortHeader
              label="Ключевое слово"
              column="keyword"
              sort={sort}
              onSort={onSort}
              className="w-[160px]"
            />
            <SortHeader
              label="Дата"
              column="createdAt"
              sort={sort}
              onSort={onSort}
              className="w-[130px]"
            />
            <SortHeader
              label="Приоритет"
              column="priority"
              sort={sort}
              onSort={onSort}
              className="w-[100px]"
            />
            <SortHeader
              label="Статус"
              column="status"
              sort={sort}
              onSort={onSort}
              className="w-[105px]"
            />
            <TableHead className="w-[100px] pr-5 text-right">
              Действия
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {leads.map((lead) => (
            <TableRow key={lead.id}>
              <TableCell className="pl-5">
                <button
                  type="button"
                  onClick={() => onView(lead)}
                  className="group flex max-w-full items-center gap-2.5 text-left"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-elevated text-[10px] font-semibold text-cherry-soft">
                    {getInitials(lead.name)}
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-[12.5px] font-medium text-ink transition-colors group-hover:text-cherry-soft">
                        {lead.name}
                      </span>
                      {lead.hot ? (
                        <Flame
                          size={11}
                          className="shrink-0 fill-cherry text-cherry"
                          aria-label="Горячий лид"
                        />
                      ) : null}
                    </span>
                    <span className="mt-0.5 block truncate text-[10.5px] text-muted">
                      {lead.handle}
                    </span>
                  </span>
                </button>
              </TableCell>

              <TableCell>
                <button
                  type="button"
                  onClick={() => onView(lead)}
                  className="block max-w-[320px] text-left text-[12px] leading-5 text-muted transition-colors hover:text-ink/90"
                  title={lead.message}
                >
                  {truncate(lead.message, 100)}
                </button>
              </TableCell>

              <TableCell>
                <p className="max-w-[160px] truncate text-[11.5px] text-ink/80">
                  {lead.sourceName}
                </p>
                <p className="mt-0.5 text-[10px] text-muted">
                  {lead.sourceType === 'chat'
                    ? 'Чат'
                    : lead.sourceType === 'forum'
                      ? 'Форум'
                      : 'Соцсеть'}
                </p>
              </TableCell>

              <TableCell>
                <span className="inline-flex max-w-[150px] items-center truncate rounded-md border border-line/80 bg-white/[0.025] px-1.5 py-0.5 text-[10.5px] text-ink/75">
                  {lead.keyword}
                </span>
              </TableCell>

              <TableCell>
                <span
                  className="whitespace-nowrap text-[11.5px] text-muted"
                  title={formatDateTime(lead.createdAt)}
                >
                  {formatRelative(lead.createdAt)}
                </span>
              </TableCell>

              <TableCell>
                <PriorityBadge priority={lead.priority} />
              </TableCell>

              <TableCell>
                <StatusBadge status={lead.status} />
              </TableCell>

              <TableCell className="pr-5">
                <div className="flex items-center justify-end gap-0.5">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onView(lead)}
                    title="Подробнее"
                    aria-label={`Подробнее о лиде ${lead.name}`}
                  >
                    <Eye size={14} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onToggleHot(lead)}
                    title={
                      lead.hot ? 'Снять с горячих' : 'Отметить горячим'
                    }
                    aria-label={
                      lead.hot ? 'Снять с горячих' : 'Отметить горячим'
                    }
                    className={cn(
                      lead.hot && 'text-cherry-soft hover:text-cherry-soft',
                    )}
                  >
                    <Flame
                      size={14}
                      className={cn(lead.hot && 'fill-cherry-soft')}
                    />
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        title="Изменить статус"
                        aria-label={`Изменить статус лида ${lead.name}`}
                      >
                        <MoreHorizontal size={15} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuLabel>Изменить статус</DropdownMenuLabel>
                      <DropdownMenuRadioGroup
                        value={lead.status}
                        onValueChange={(value) => onStatusChange(lead, value)}
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <DropdownMenuRadioItem
                            key={status.value}
                            value={status.value}
                          >
                            <span
                              className={cn(
                                'h-1.5 w-1.5 rounded-full',
                                status.dot,
                              )}
                            />
                            {status.label}
                          </DropdownMenuRadioItem>
                        ))}
                      </DropdownMenuRadioGroup>
                      <div className="mt-1 border-t border-line/70 px-2 pb-1 pt-2 text-[10px] leading-4 text-muted">
                        Текущий статус:{' '}
                        {STATUSES[lead.status]?.label ?? '—'}
                      </div>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
