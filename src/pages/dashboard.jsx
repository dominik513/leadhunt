import { useEffect, useMemo, useState } from 'react'
import {
  Database,
  Download,
  Flame,
  MessageSquareText,
  Plus,
  Radar,
  SearchX,
} from 'lucide-react'
import {
  STATUSES,
  PRIORITIES,
  STATUS_OPTIONS,
} from '../lib/constants'
import {
  getDashboardKpis,
} from '../lib/analytics'
import {
  endOfDay,
  formatDateTime,
  isToday,
  isWithinLastDays,
  startOfDay,
} from '../lib/date'
import { exportLeadsCsv } from '../lib/csv'
import { formatNumber, formatPercent, truncate } from '../lib/utils'
import { useApp } from '../store/AppContext'
import { useToast } from '../components/ui/toast'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { PageHeader } from '../components/shared/page-header'
import { KpiCard } from '../components/shared/kpi-card'
import { SystemStatusPill } from '../components/shared/system-status'
import { Pagination } from '../components/shared/pagination'
import { ActivityChart } from '../components/dashboard/activity-chart'
import { LeadFilters } from '../components/dashboard/lead-filters'
import { LeadsTable } from '../components/dashboard/leads-table'
import { LeadDetailsDialog } from '../components/dashboard/lead-details-dialog'
import { AddLeadDialog } from '../components/dashboard/add-lead-dialog'

const PAGE_SIZE = 8

const INITIAL_FILTERS = {
  search: '',
  sourceId: 'all',
  keyword: 'all',
  status: 'all',
  priority: 'all',
  dateRange: 'all',
  dateFrom: '',
  dateTo: '',
}

const STATUS_ORDER = {
  new: 0,
  contacted: 1,
  replied: 2,
  irrelevant: 3,
}

function isFilterActive(filters) {
  return Boolean(
    filters.search.trim() ||
      filters.sourceId !== 'all' ||
      filters.keyword !== 'all' ||
      filters.status !== 'all' ||
      filters.priority !== 'all' ||
      filters.dateRange !== 'all' ||
      (filters.dateRange === 'custom' &&
        (filters.dateFrom || filters.dateTo)),
  )
}

export function DashboardPage() {
  const { leads, sources, keywords, isConfigured, setLeadStatus, toggleLeadHot, deleteLead } =
    useApp()
  const toast = useToast()

  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [sort, setSort] = useState({ key: 'createdAt', direction: 'desc' })
  const [page, setPage] = useState(1)
  const [detailsId, setDetailsId] = useState(null)
  const [addOpen, setAddOpen] = useState(false)

  const kpis = useMemo(() => getDashboardKpis(leads), [leads])
  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase()
    const from = filters.dateFrom
      ? startOfDay(new Date(`${filters.dateFrom}T00:00:00`))
      : null
    const to = filters.dateTo
      ? endOfDay(new Date(`${filters.dateTo}T00:00:00`))
      : null

    return leads.filter((lead) => {
      if (query) {
        const haystack =
          `${lead.name} ${lead.handle} ${lead.message} ${lead.keyword} ${lead.sourceName}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      if (filters.sourceId !== 'all' && lead.sourceId !== filters.sourceId) {
        return false
      }
      if (filters.keyword !== 'all' && lead.keyword !== filters.keyword) {
        return false
      }
      if (filters.status !== 'all' && lead.status !== filters.status) {
        return false
      }
      if (filters.priority !== 'all' && lead.priority !== filters.priority) {
        return false
      }
      if (filters.dateRange === 'today' && !isToday(lead.createdAt)) {
        return false
      }
      if (
        filters.dateRange !== 'all' &&
        filters.dateRange !== 'today' &&
        filters.dateRange !== 'custom'
      ) {
        if (!isWithinLastDays(lead.createdAt, Number(filters.dateRange))) {
          return false
        }
      }
      if (filters.dateRange === 'custom') {
        const date = new Date(lead.createdAt)
        if (from && date < from) return false
        if (to && date > to) return false
      }
      return true
    })
  }, [leads, filters])

  const sorted = useMemo(() => {
    const direction = sort.direction === 'asc' ? 1 : -1
    return [...filtered].sort((first, second) => {
      let result = 0
      switch (sort.key) {
        case 'name':
          result = first.name.localeCompare(second.name, 'ru')
          break
        case 'sourceName':
          result = first.sourceName.localeCompare(second.sourceName, 'ru')
          break
        case 'keyword':
          result = first.keyword.localeCompare(second.keyword, 'ru')
          break
        case 'priority':
          result =
            (PRIORITIES[first.priority]?.rank ?? 0) -
            (PRIORITIES[second.priority]?.rank ?? 0)
          break
        case 'status':
          result =
            (STATUS_ORDER[first.status] ?? 0) -
            (STATUS_ORDER[second.status] ?? 0)
          break
        case 'createdAt':
        default:
          result = new Date(first.createdAt) - new Date(second.createdAt)
          break
      }
      if (result === 0) {
        result = new Date(first.createdAt) - new Date(second.createdAt)
      }
      return result * direction
    })
  }, [filtered, sort])

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const paginated = sorted.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  )

  useEffect(() => {
    setPage(1)
  }, [filters, sort])

  useEffect(() => {
    if (page > pageCount) setPage(pageCount)
  }, [page, pageCount])

  const keywordOptions = useMemo(() => {
    const set = new Set(keywords.map((keyword) => keyword.word))
    leads.forEach((lead) => {
      if (lead.keyword) set.add(lead.keyword)
    })
    return [...set].sort((a, b) => a.localeCompare(b, 'ru'))
  }, [keywords, leads])

  const activeCount = useMemo(() => {
    let count = 0
    if (filters.search.trim()) count += 1
    if (filters.sourceId !== 'all') count += 1
    if (filters.keyword !== 'all') count += 1
    if (filters.status !== 'all') count += 1
    if (filters.priority !== 'all') count += 1
    if (filters.dateRange !== 'all') count += 1
    return count
  }, [filters])

  const selectedLead = detailsId
    ? leads.find((lead) => lead.id === detailsId) ?? null
    : null

  const handleSort = (key) => {
    setSort((current) =>
      current.key === key
        ? {
            key,
            direction: current.direction === 'asc' ? 'desc' : 'asc',
          }
        : { key, direction: key === 'createdAt' ? 'desc' : 'asc' },
    )
  }

  const handleToggleHot = (lead, value = !lead.hot) => {
    toggleLeadHot(lead.id, value)
    toast.success(
      value ? 'Лид отмечен горячим' : 'Лид снят с горячих',
      lead.name,
    )
  }

  const handleStatusChange = (lead, status) => {
    if (lead.status === status) return
    setLeadStatus(lead.id, status)
    toast.success(
      `Статус изменён на «${STATUSES[status].label}»`,
      lead.name,
    )
  }

  const handleDelete = (lead) => {
    deleteLead(lead.id)
    setDetailsId(null)
    toast.success('Лид удалён', `«${lead.name}» больше не отображается в базе.`)
  }

  const handleExport = () => {
    if (!sorted.length) {
      toast.warning('Нечего экспортировать', 'Под текущие фильтры не попал ни один лид.')
      return
    }
    const filename = exportLeadsCsv(sorted)
    toast.success(
      'CSV-файл сформирован',
      `${sorted.length} лидов · ${filename}`,
    )
  }

  return (
    <div>
      <PageHeader
        eyebrow="Центр мониторинга"
        title="LEADHUNT — Парсер лидов"
        description="Центр мониторинга потенциальных клиентов. Контролируйте поток лидов, приоритеты и работу с контактами в одном окне."
        meta={<SystemStatusPill configured={isConfigured} />}
        actions={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(true)}>
              <Plus size={15} />
              Добавить лид
            </Button>
            <Button variant="secondary" onClick={handleExport}>
              <Download size={15} />
              Экспорт CSV
            </Button>
          </>
        }
      />

      <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Найдено сегодня"
          value={formatNumber(kpis.foundToday.value)}
          icon={Radar}
          accent="cherry"
          delta={kpis.foundToday.delta}
          hint={
            kpis.foundToday.previous
              ? `вчера — ${kpis.foundToday.previous}`
              : 'вчера новых лидов не было'
          }
        />
        <KpiCard
          label="Всего лидов"
          value={formatNumber(kpis.total.value)}
          icon={Database}
          accent="pink"
          delta={kpis.total.delta}
          hint={`+${kpis.total.newLast7} за последние 7 дней`}
        />
        <KpiCard
          label="Горячих лидов"
          value={formatNumber(kpis.hot.value)}
          icon={Flame}
          accent="warning"
          delta={kpis.hot.delta}
          hint={`${kpis.hot.share.toFixed(0)}% от всей базы`}
        />
        <KpiCard
          label="Конверсия в ответ"
          value={formatPercent(kpis.conversion.value, 0)}
          icon={MessageSquareText}
          accent="success"
          delta={kpis.conversion.delta}
          deltaSuffix=" п.п."
          hint={
            kpis.conversion.written
              ? `${kpis.conversion.replied} из ${kpis.conversion.written} ответили`
              : 'пока нет написанных лидов'
          }
        />
      </section>

      <section className="mt-4">
        <ActivityChart leads={leads} />
      </section>

      <section className="mt-4">
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold tracking-tight text-ink">
                  Найденные лиды
                </h2>
                <Badge variant="danger">
                  {formatNumber(filtered.length)}
                </Badge>
                {activeCount > 0 ? (
                  <span className="inline-flex items-center gap-1 text-[10px] text-muted">
                    <SearchX size={11} />
                    отфильтровано из {formatNumber(leads.length)}
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-xs text-muted">
                Все лиды из подключённых источников с приоритетом и статусом
                обработки
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[10px] text-muted">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white/[0.025] px-2 py-1">
                Сортировка:
                <span className="text-ink/80">
                  {sort.key === 'createdAt'
                    ? 'дата'
                    : sort.key === 'name'
                      ? 'имя'
                      : sort.key === 'sourceName'
                        ? 'источник'
                        : sort.key === 'keyword'
                          ? 'ключевое слово'
                          : sort.key === 'priority'
                            ? 'приоритет'
                            : 'статус'}
                </span>
                <span className="text-cherry-soft">
                  {sort.direction === 'asc' ? '↑' : '↓'}
                </span>
              </span>
              <span className="hidden items-center gap-1 sm:inline-flex">
                Обновлено{' '}
                {formatDateTime(
                  sorted[0]?.createdAt ?? new Date().toISOString(),
                )}
              </span>
            </div>
          </div>

          <LeadFilters
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters(INITIAL_FILTERS)}
            sources={sources}
            keywords={keywordOptions}
            activeCount={activeCount}
          />

          <LeadsTable
            leads={paginated}
            sort={sort}
            onSort={handleSort}
            onView={(lead) => setDetailsId(lead.id)}
            onToggleHot={handleToggleHot}
            onStatusChange={handleStatusChange}
            filtersActive={activeCount > 0}
            onResetFilters={() => setFilters(INITIAL_FILTERS)}
            onAddLead={() => setAddOpen(true)}
          />

          <Pagination
            page={safePage}
            pageCount={pageCount}
            total={sorted.length}
            pageSize={PAGE_SIZE}
            onPageChange={(next) =>
              setPage(Math.min(Math.max(next, 1), pageCount))
            }
          />
        </Card>
      </section>
    </div>
  )
}
