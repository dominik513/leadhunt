import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { buildActivitySeries } from '../../lib/analytics'
import { formatNumber, pluralize } from '../../lib/utils'
import { Card } from '../ui/card'

function ActivityTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload
  return (
    <div className="rounded-lg border border-line bg-[#1c161b] px-3 py-2 shadow-xl shadow-black/40">
      <p className="text-[10px] text-muted">{point.fullLabel}</p>
      <p className="mt-1 text-sm font-semibold text-ink">
        {point.count}{' '}
        <span className="text-xs font-normal text-muted">
          {pluralize(point.count, 'лид', 'лида', 'лидов')}
        </span>
      </p>
    </div>
  )
}

export function ActivityChart({ leads }) {
  const data = buildActivitySeries(leads, 7)
  const total = data.reduce((sum, point) => sum + point.count, 0)
  const peak = data.reduce(
    (best, point) => (point.count > best.count ? point : best),
    data[0] ?? { count: 0, label: '—' },
  )
  const average = total / (data.length || 1)

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-4 p-5 pb-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold tracking-tight text-ink">
              Активность поиска
            </h2>
            <span className="inline-flex items-center gap-1 rounded-md border border-line bg-white/[0.03] px-1.5 py-0.5 text-[10px] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-cherry" />7 дней
            </span>
          </div>
          <p className="mt-1 text-xs text-muted">
            Количество найденных лидов по дням
          </p>
        </div>
        <div className="flex items-center gap-5 sm:text-right">
          <div>
            <p className="text-[10px] uppercase tracking-[0.08em] text-muted">
              За период
            </p>
            <p className="mt-1 text-lg font-semibold leading-none text-ink tabular-nums">
              {formatNumber(total)}
            </p>
          </div>
          <div className="h-8 w-px bg-line" />
          <div>
            <p className="text-[10px] uppercase tracking-[0.08em] text-muted">
              В среднем
            </p>
            <p className="mt-1 text-lg font-semibold leading-none text-cherry-soft tabular-nums">
              {average.toFixed(1).replace('.', ',')}
            </p>
          </div>
        </div>
      </div>

      <div className="h-[240px] w-full px-2 pb-3 pt-1 sm:h-[270px] sm:px-3">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 12, right: 12, left: -18, bottom: 0 }}
          >
            <defs>
              <linearGradient id="activity-gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E11D48" stopOpacity={0.3} />
                <stop offset="70%" stopColor="#E11D48" stopOpacity={0.06} />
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
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: '#A1A1AA', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={42}
            />
            <Tooltip
              content={<ActivityTooltip />}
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
              fill="url(#activity-gradient)"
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
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/60 px-5 py-2.5 text-[10px] text-muted">
        <span>
          Пик активности:{' '}
          <span className="font-medium text-ink/90">{peak.label}</span> —{' '}
          {peak.count} {pluralize(peak.count, 'лид', 'лида', 'лидов')}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-cherry" />
          Найдено системой
        </span>
      </div>
    </Card>
  )
}
