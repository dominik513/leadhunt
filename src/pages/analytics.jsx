import { useMemo, useState } from 'react'
import {
  Database,
  Download,
  Flame,
  MessageSquareText,
  Target,
} from 'lucide-react'
import { ANALYTICS_PERIODS } from '../lib/constants'
import { getAnalyticsKpis } from '../lib/analytics'
import { exportLeadsCsv } from '../lib/csv'
import { formatNumber, formatPercent } from '../lib/utils'
import { useApp } from '../store/AppContext'
import { useToast } from '../components/ui/toast'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { PageHeader } from '../components/shared/page-header'
import { KpiCard } from '../components/shared/kpi-card'
import {
  FunnelCard,
  HotSplitCard,
  KeywordDistributionCard,
  PeriodActivityChart,
  SourceDistributionChart,
  StatusDistributionChart,
} from '../components/analytics/analytics-charts'

export function AnalyticsPage() {
  const { leads } = useApp()
  const toast = useToast()
  const [period, setPeriod] = useState(30)

  const kpis = useMemo(() => getAnalyticsKpis(leads, period), [leads, period])
  const periodLabel = `${period} ${period === 7 ? 'дней' : 'дней'}`

  const handleExport = () => {
    if (!kpis.period.length) {
      toast.warning(
        'Нечего экспортировать',
        'За выбранный период лидов не найдено.',
      )
      return
    }
    const filename = exportLeadsCsv(kpis.period)
    toast.success(
      'Экспорт периода готов',
      `${kpis.period.length} лидов · ${filename}`,
    )
  }

  return (
    <div>
      <PageHeader
        eyebrow="Аналитика"
        title="Аналитика лидов"
        description="Динамика привлечения, качество базы и конверсия между статусами. Данные обновляются автоматически при изменении лидов."
        meta={
          <Badge className="border-cherry/30 bg-cherry/10 text-cherry-soft">
            Период: {periodLabel}
          </Badge>
        }
        actions={
          <>
            <div
              className="inline-flex items-center rounded-lg border border-line bg-card p-1"
              role="group"
              aria-label="Период аналитики"
            >
              {ANALYTICS_PERIODS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setPeriod(item.value)}
                  className={
                    item.value === period
                      ? 'rounded-md bg-cherry px-3 py-1.5 text-[11px] font-medium text-white shadow-sm'
                      : 'rounded-md px-3 py-1.5 text-[11px] font-medium text-muted transition-colors hover:bg-white/[0.04] hover:text-ink'
                  }
                  aria-pressed={item.value === period}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <Button variant="secondary" onClick={handleExport}>
              <Download size={14} />
              Экспорт CSV
            </Button>
          </>
        }
      />

      <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Всего лидов"
          value={formatNumber(kpis.totalAll)}
          icon={Database}
          accent="pink"
          delta={kpis.delta}
          hint={`+${kpis.periodCount} за ${periodLabel}`}
        />
        <KpiCard
          label="Горячих за период"
          value={formatNumber(kpis.hot)}
          icon={Flame}
          accent="warning"
          hint={`${kpis.hotAll} горячих во всей базе`}
        />
        <KpiCard
          label="Ответили за период"
          value={formatNumber(kpis.replied)}
          icon={MessageSquareText}
          accent="success"
          hint={`${kpis.written} лидов получили сообщение`}
        />
        <KpiCard
          label="Конверсия в ответ"
          value={formatPercent(kpis.conversion, 0)}
          icon={Target}
          accent="cherry"
          delta={kpis.conversionDelta}
          deltaSuffix=" п.п."
          hint={
            kpis.written
              ? `${kpis.replied} из ${kpis.written} написанных`
              : 'пока нет написанных лидов'
          }
        />
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <PeriodActivityChart leads={leads} days={period} />
        <SourceDistributionChart leads={kpis.period} />
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <StatusDistributionChart leads={kpis.period} />
        <FunnelCard leads={kpis.period} />
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <KeywordDistributionCard leads={kpis.period} />
        <HotSplitCard
          leads={kpis.period}
          averagePerDay={kpis.averagePerDay}
        />
      </section>
    </div>
  )
}
