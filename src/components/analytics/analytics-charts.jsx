import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  buildActivitySeries,
  buildFunnel,
  buildKeywordDistribution,
  buildSourceDistribution,
  buildStatusDistribution,
  getHotSplit,
} from '../../lib/analytics'
import { formatNumber, formatPercent, pluralize } from '../../lib/utils'
import { cn } from '../../lib/utils'
import { Card } from '../ui/card'
import { Badge } from '../ui/badge'
import { EmptyState } from '../shared/empty-state'
import { Flame, Hash, PieChart as PieIcon, Target, Users } from 'lucide-react'

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const item = payload[0]
  const title = item?.payload?.fullLabel || item?.name || label
  return (
    <div className="rounded-lg border border-line bg-[#1c161b] px-3 py-2 shadow-xl shadow-black/40">
      <p className="text-[10px] text-muted">{title}</p>
      <p className="mt-1 text-sm font-semibold text-ink">
        {formatNumber(item.value)}{' '}
        <span className="text-xs font-normal text-muted">
          {pluralize(Number(item.value), 'лид', 'лида', 'лидов')}
        </span>
      </p>
      {item?.payload?.percent != null ? (
        <p className="mt-0.5 text-[10px] text-cherry-soft">
          {formatPercent(item.payload.percent, 1)} от общего числа
        </p>
      ) : null}
    </div>
  )
}

function CardHeader({ title, subtitle, right, badge }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 p-5 pb-3">
      <div>
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold tracking-tight text-ink">
            {title}
          </h3>
          {badge ? <Badge>{badge}</Badge> : null}
        </div>
        {subtitle ? (
          <p className="mt-1 text-xs text-muted">{subtitle}</p>
        ) : null}
      </div>
      {right}
    </div>
  )
}

export function PeriodActivityChart({ leads, days }) {
  const data = buildActivitySeries(leads, days)
  const total = data.reduce((sum, point) => sum + point.count, 0)
  const average = total / (data.length || 1)

  return (
    <Card className="flex min-h-[360px] flex-col overflow-hidden xl:col-span-2">
      <CardHeader
        title="Динамика привлечения"
        subtitle={`Найдено лидов за последние ${days} дней`}
        right={
          <div className="flex items-center gap-5 text-right">
            <div>
              <p className="text-[9px] uppercase tracking-[0.08em] text-muted">
                Всего
              </p>
              <p className="mt-0.5 text-base font-semibold leading-none text-ink tabular-nums">
                {formatNumber(total)}
              </p>
            </div>
            <div className="h-7 w-px bg-line" />
            <div>
              <p className="text-[9px] uppercase tracking-[0.08em] text-muted">
                В среднем
              </p>
              <p className="mt-0.5 text-base font-semibold leading-none text-cherry-soft tabular-nums">
                {average.toFixed(1).replace('.', ',')}
              </p>
            </div>
          </div>
        }
      />
      <div className="min-h-0 flex-1 px-2 pb-4 sm:px-3">
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 14, right: 12, left: -18, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="analytics-activity-gradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#E11D48" stopOpacity={0.32} />
                  <stop offset="70%" stopColor="#E11D48" stopOpacity={0.07} />
                  <stop offset="100%" stopColor="#E11D48" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#38202A"
                strokeOpacity={0.45}
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fill: '#A1A1AA', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                dy={8}
                interval="preserveStartEnd"
                minTickGap={32}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: '#A1A1AA', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={42}
              />
              <Tooltip
                content={<ChartTooltip />}
                cursor={{
                  stroke: '#FB7185',
                  strokeOpacity: 0.25,
                  strokeDasharray: '4 4',
                }}
              />
              <Area
                type="monotone"
                dataKey="count"
                name="Лиды"
                stroke="#E11D48"
                strokeWidth={2}
                fill="url(#analytics-activity-gradient)"
                dot={false}
                activeDot={{
                  r: 4,
                  fill: '#0B0B0E',
                  stroke: '#FB7185',
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-line/60 px-5 py-2.5 text-[10px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-cherry" />
          Найдено системой
        </span>
        <span>
          {days <= 31 ? 'Дневная детализация' : 'Недельная детализация'}
        </span>
      </div>
    </Card>
  )
}

export function SourceDistributionChart({ leads }) {
  const data = buildSourceDistribution(leads)
  const total = leads.length

  return (
    <Card className="flex min-h-[360px] flex-col overflow-hidden">
      <CardHeader
        title="Источники"
        subtitle="Распределение найденных лидов"
        badge={data.length || undefined}
      />
      {data.length ? (
        <>
          <div className="relative mx-auto h-[190px] w-full max-w-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={78}
                  paddingAngle={2}
                  stroke="#171318"
                  strokeWidth={3}
                >
                  {data.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-xl font-semibold leading-none text-ink tabular-nums">
                {formatNumber(total)}
              </p>
              <p className="mt-1 text-[9px] uppercase tracking-[0.08em] text-muted">
                лидов
              </p>
            </div>
          </div>
          <div className="flex-1 space-y-1.5 px-5 pb-5">
            {data.map((entry) => (
              <div
                key={entry.name}
                className="flex items-center gap-2 text-[10.5px]"
              >
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: entry.color }}
                />
                <span className="min-w-0 flex-1 truncate text-muted">
                  {entry.name}
                </span>
                <span className="font-medium text-ink/90 tabular-nums">
                  {entry.value}
                </span>
                <span className="w-9 text-right text-muted/70 tabular-nums">
                  {entry.percent.toFixed(0)}%
                </span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          icon={PieIcon}
          title="Нет данных за период"
          description="Измените период или запустите поиск, чтобы увидеть распределение."
          compact
        />
      )}
    </Card>
  )
}

export function StatusDistributionChart({ leads }) {
  const data = buildStatusDistribution(leads)
  const hasData = data.some((item) => item.value > 0)

  return (
    <Card className="flex min-h-[300px] flex-col overflow-hidden">
      <CardHeader
        title="Статусы лидов"
        subtitle="Текущее состояние лидов за выбранный период"
      />
      {hasData ? (
        <>
          <div className="h-[195px] w-full px-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#38202A"
                  strokeOpacity={0.45}
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#A1A1AA', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  dy={6}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#A1A1AA', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={38}
                />
                <Tooltip
                  content={<ChartTooltip />}
                  cursor={{ fill: 'rgba(255,255,255,0.025)' }}
                />
                <Bar dataKey="value" name="Лиды" radius={[4, 4, 0, 0]}>
                  {data.map((entry) => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line/60 px-5 py-2.5">
            {data.map((entry) => (
              <span
                key={entry.key}
                className="inline-flex items-center gap-1.5 text-[10px] text-muted"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: entry.color }}
                />
                {entry.name}
                <span className="text-ink/80 tabular-nums">{entry.value}</span>
              </span>
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          icon={Target}
          title="Нет данных за период"
          description="Выберите другой период, чтобы увидеть статусы лидов."
          compact
        />
      )}
    </Card>
  )
}

export function FunnelCard({ leads }) {
  const funnel = buildFunnel(leads)

  return (
    <Card className="flex min-h-[300px] flex-col overflow-hidden">
      <CardHeader
        title="Конверсия"
        subtitle="Путь лида от находки до ответа"
        right={
          <div className="rounded-lg border border-success/20 bg-success/[0.06] px-2.5 py-1 text-right">
            <p className="text-[9px] uppercase tracking-[0.06em] text-muted">
              В ответ
            </p>
            <p className="mt-0.5 text-sm font-semibold leading-none text-success tabular-nums">
              {formatPercent(funnel.responseRate, 0)}
            </p>
          </div>
        }
      />
      <div className="flex-1 px-5 pb-4">
        <div className="space-y-2.5">
          {funnel.stages.map((stage, index) => (
            <div key={stage.key}>
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="flex items-center gap-1.5 text-ink/80">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: stage.color }}
                  />
                  {stage.label}
                </span>
                <span className="text-muted tabular-nums">
                  {stage.value}{' '}
                  <span className="text-muted/60">
                    · {formatPercent(stage.percent, 0)}
                  </span>
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
                <div
                  className="h-full rounded-full transition-[width] duration-500"
                  style={{
                    width: `${stage.percent}%`,
                    backgroundColor: stage.color,
                  }}
                />
              </div>
              {index < funnel.stages.length - 1 ? (
                <div className="mt-1 flex justify-center">
                  <span className="text-[8px] text-muted/50">▼</span>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/60 px-5 py-2.5 text-[10px] text-muted">
        <span>
          Написали:{' '}
          <span className="text-ink/80">{formatPercent(funnel.contactRate, 0)}</span>{' '}
          от всех
        </span>
        <span>
          Ответили:{' '}
          <span className="text-success">
            {funnel.stages[3].value} из {funnel.stages[2].value}
          </span>
        </span>
      </div>
    </Card>
  )
}

export function KeywordDistributionCard({ leads }) {
  const data = buildKeywordDistribution(leads, 7)
  const max = Math.max(...data.map((item) => item.value), 1)

  return (
    <Card className="flex flex-col overflow-hidden">
      <CardHeader
        title="Ключевые слова"
        subtitle="Фразы, которые чаще всего приводят лидов"
        badge={data.length || undefined}
      />
      {data.length ? (
        <div className="space-y-3 px-5 pb-5">
          {data.map((item, index) => (
            <div key={item.name}>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="w-3.5 shrink-0 text-[9px] text-muted/60 tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1 truncate text-ink/80">
                  {item.name}
                </span>
                <span className="text-muted tabular-nums">
                  {item.value}{' '}
                  <span className="text-muted/60">
                    · {item.percent.toFixed(0)}%
                  </span>
                </span>
              </div>
              <div className="ml-5.5 mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
                <div
                  className={cn(
                    'h-full rounded-full',
                    index === 0 ? 'bg-cherry' : 'bg-cherry/55',
                  )}
                  style={{ width: `${(item.value / max) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Hash}
          title="Нет данных за период"
          description="За выбранный период лиды по ключевым словам не найдены."
          compact
        />
      )}
    </Card>
  )
}

export function HotSplitCard({ leads, averagePerDay }) {
  const split = getHotSplit(leads)

  return (
    <Card className="flex flex-col overflow-hidden">
      <CardHeader
        title="Качество лидов"
        subtitle="Соотношение горячих и обычных лидов"
        right={
          <Badge className="border-cherry/30 bg-cherry/10 text-cherry-soft">
            {formatPercent(split.hotPercent, 0)} горячих
          </Badge>
        }
      />
      <div className="grid grid-cols-2 gap-2 px-5">
        <div className="rounded-lg border border-cherry/20 bg-cherry/[0.05] p-3">
          <div className="flex items-center gap-1.5 text-[10px] text-cherry-soft">
            <Flame size={12} />
            Горячие
          </div>
          <p className="mt-1.5 text-xl font-semibold leading-none text-ink tabular-nums">
            {split.hot}
          </p>
          <p className="mt-1 text-[10px] text-muted">
            {formatPercent(split.hotPercent, 0)} от периода
          </p>
        </div>
        <div className="rounded-lg border border-line bg-white/[0.02] p-3">
          <div className="flex items-center gap-1.5 text-[10px] text-muted">
            <Users size={12} />
            Обычные
          </div>
          <p className="mt-1.5 text-xl font-semibold leading-none text-ink tabular-nums">
            {split.regular}
          </p>
          <p className="mt-1 text-[10px] text-muted">
            {formatPercent(split.regularPercent, 0)} от периода
          </p>
        </div>
      </div>
      <div className="px-5 pt-3">
        <div className="flex h-2 overflow-hidden rounded-full bg-white/[0.05]">
          <div
            className="h-full bg-cherry transition-[width] duration-500"
            style={{ width: `${split.hotPercent}%` }}
          />
          <div
            className="h-full bg-white/15 transition-[width] duration-500"
            style={{ width: `${split.regularPercent}%` }}
          />
        </div>
      </div>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 px-5 pb-4 pt-4 text-[10px] text-muted">
        <span>
          В среднем{' '}
          <span className="text-ink/80">
            {averagePerDay.toFixed(1).replace('.', ',')}
          </span>{' '}
          лида в день
        </span>
        <span>Статус «Нецелевой» не считается горячим</span>
      </div>
    </Card>
  )
}
