import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Clock3,
  Hash,
  Info,
  Loader2,
  Play,
  Radar,
  ScanSearch,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { formatDateTime } from '../../lib/date'
import { generateSearchResults } from '../../lib/simulation'
import { formatNumber, pluralize, truncate } from '../../lib/utils'
import { useApp } from '../../store/AppContext'
import { useToast } from '../ui/toast'
import { Badge } from '../ui/badge'
import { Button, buttonVariants } from '../ui/button'
import { Card } from '../ui/card'
import { cn } from '../../lib/utils'
import { PriorityBadge } from '../shared/badges'
import { EmptyState } from '../shared/empty-state'

function ConfigRow({ icon: Icon, label, value, hint, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-white/[0.03]"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-white/[0.025] text-cherry-soft">
        <Icon size={14} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink/90">
          {label}
          {value > 0 ? (
            <CheckCircle2 size={11} className="text-success" />
          ) : (
            <CircleAlert size={11} className="text-warning" />
          )}
        </span>
        <span className="mt-0.5 block truncate text-[10px] text-muted">
          {hint}
        </span>
      </span>
      <ChevronRight
        size={13}
        className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-cherry-soft"
      />
    </button>
  )
}

export function SearchSimulation({ onGoToTab }) {
  const {
    keywords,
    sources,
    stopwords,
    lastRun,
    addLeads,
    setLastRun,
    isConfigured,
  } = useApp()
  const toast = useToast()

  const [status, setStatus] = useState('idle')
  const [progress, setProgress] = useState(0)
  const [logs, setLogs] = useState([])
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [liveStats, setLiveStats] = useState({
    scanned: 0,
    found: 0,
    filtered: 0,
  })
  const timersRef = useRef([])

  const clearTimers = () => {
    timersRef.current.forEach((timer) => clearTimeout(timer))
    timersRef.current = []
  }

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timer) => clearTimeout(timer))
      timersRef.current = []
    }
  }, [])

  const activeKeywords = keywords.filter((keyword) => keyword.word?.trim())
  const activeSources = sources.filter((source) => source.active)
  const running = status === 'running'

  const startSearch = () => {
    if (running) return
    clearTimers()
    setError('')

    const generated = generateSearchResults({
      keywords,
      sources,
      stopwords,
    })

    if (generated.error) {
      setStatus('error')
      setError(generated.error)
      setResult(null)
      setProgress(0)
      setLogs([])
      toast.error('Поиск не запущен', generated.error)
      return
    }

    setStatus('running')
    setProgress(0)
    setResult(null)
    setLiveStats({ scanned: 0, found: 0, filtered: 0 })
    setLogs([
      {
        text: 'Демо-движок инициализирован. Подготовка источников…',
        tone: 'done',
      },
    ])

    const steps = [
      {
        delay: 650,
        progress: 18,
        scannedPct: 0.2,
        foundPct: 0.1,
        text: `Подключение к активным источникам: ${generated.activeSources}`,
      },
      {
        delay: 1300,
        progress: 42,
        scannedPct: 0.46,
        foundPct: 0.3,
        text: `Сканирование сообщений и профилей…`,
      },
      {
        delay: 2000,
        progress: 66,
        scannedPct: 0.7,
        foundPct: 0.58,
        text: `Сопоставление с ключевыми словами: ${generated.activeKeywords} фраз`,
      },
      {
        delay: 2650,
        progress: 86,
        scannedPct: 0.92,
        foundPct: 0.82,
        text: `Фильтрация стоп-слов: отсеяно ${generated.filteredCount}`,
      },
    ]

    steps.forEach((step) => {
      const timer = window.setTimeout(() => {
        setProgress(step.progress)
        setLiveStats({
          scanned: Math.round(generated.scanned * step.scannedPct),
          found: Math.round(generated.target * step.foundPct),
          filtered: step.progress >= 86 ? generated.filteredCount : 0,
        })
        setLogs((current) => [...current, { text: step.text, tone: 'done' }])
      }, step.delay)
      timersRef.current.push(timer)
    })

    const finishTimer = window.setTimeout(() => {
      addLeads(generated.leads)
      setLastRun({
        at: generated.generatedAt,
        found: generated.leads.length,
        filtered: generated.filteredCount,
        scanned: generated.scanned,
        keywords: generated.keywordsUsed,
        sources: generated.sourcesUsed,
      })
      setResult(generated)
      setProgress(100)
      setLiveStats({
        scanned: generated.scanned,
        found: generated.leads.length,
        filtered: generated.filteredCount,
      })
      setLogs((current) => [
        ...current,
        {
          text: `Готово: ${generated.leads.length} ${pluralize(generated.leads.length, 'лид добавлен', 'лида добавлено', 'лидов добавлено')} в дашборд`,
          tone: 'success',
        },
      ])
      setStatus('done')
      toast.success(
        `Найдено ${generated.leads.length} ${pluralize(generated.leads.length, 'лид', 'лида', 'лидов')}`,
        `Отфильтровано стоп-словами: ${generated.filteredCount}. Результаты уже в дашборде.`,
      )
    }, 3300)
    timersRef.current.push(finishTimer)
  }

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6 sm:pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold tracking-tight text-ink">
                Симуляция поиска
              </h2>
              <Badge
                className={cn(
                  running
                    ? 'border-warning/30 bg-warning/10 text-warning'
                    : status === 'done'
                      ? 'border-success/30 bg-success/10 text-success'
                      : 'border-line bg-white/[0.04] text-muted',
                )}
              >
                {running
                  ? 'Выполняется'
                  : status === 'done'
                    ? 'Завершено'
                    : 'Готово к запуску'}
              </Badge>
            </div>
            <p className="mt-1 max-w-xl text-xs leading-5 text-muted">
              Демонстрационный движок сгенерирует от 5 до 15 реалистичных лидов
              на основе активных ключевых слов, источников и стоп-слов.
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-line bg-white/[0.025] px-2 py-1 text-[10px] text-muted">
            <ShieldCheck size={11} className="text-success" />
            Демо-режим
          </span>
        </div>

        <div className="px-5 pb-5 sm:px-6">
          <div className="rounded-xl border border-line bg-surface/40 p-4">
            <div className="relative flex min-h-[148px] flex-col items-center justify-center overflow-hidden rounded-lg border border-line/70 bg-background/50">
              <div className="lh-grid-bg pointer-events-none absolute inset-0 opacity-50" />
              {running ? (
                <>
                  <span className="lh-radar-ring absolute h-24 w-24 rounded-full border border-cherry/40" />
                  <span
                    className="lh-radar-ring absolute h-24 w-24 rounded-full border border-cherry/30"
                    style={{ animationDelay: '0.9s' }}
                  />
                  <span
                    className="lh-radar-ring absolute h-24 w-24 rounded-full border border-cherry/20"
                    style={{ animationDelay: '1.8s' }}
                  />
                </>
              ) : null}
              <div
                className={cn(
                  'relative flex h-14 w-14 items-center justify-center rounded-2xl border transition-colors',
                  running
                    ? 'border-cherry/40 bg-cherry/15 text-cherry-soft'
                    : 'border-line bg-white/[0.04] text-cherry-soft',
                )}
              >
                {running ? (
                  <Loader2 size={24} className="animate-spin" />
                ) : (
                  <ScanSearch size={24} strokeWidth={1.7} />
                )}
              </div>
              <p className="relative mt-3 text-xs font-medium text-ink">
                {running
                  ? 'Сканируем источники и анализируем сообщения…'
                  : status === 'done'
                    ? 'Поиск завершён — результаты в дашборде'
                    : 'Нажмите «Запустить поиск», чтобы начать'}
              </p>
              <p className="relative mt-1 text-[10px] text-muted">
                {running
                  ? `Проверено сообщений: ${formatNumber(liveStats.scanned)}`
                  : `${activeKeywords.length} ключевых слов · ${activeSources.length} активных источников`}
              </p>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-[10px] text-muted">
                <span>
                  {running
                    ? 'Идёт обработка…'
                    : status === 'done'
                      ? 'Обработка завершена'
                      : 'Ожидание запуска'}
                </span>
                <span className="font-medium tabular-nums text-ink/80">
                  {progress}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
                <div
                  className={cn(
                    'h-full rounded-full transition-[width] duration-500 ease-out',
                    status === 'done' ? 'bg-success' : 'bg-cherry',
                  )}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <div className="rounded-lg border border-line/70 bg-card/60 px-2.5 py-2">
                <p className="text-[9px] uppercase tracking-[0.06em] text-muted">
                  Проверено
                </p>
                <p className="mt-1 text-sm font-semibold text-ink tabular-nums">
                  {formatNumber(liveStats.scanned)}
                </p>
              </div>
              <div className="rounded-lg border border-line/70 bg-card/60 px-2.5 py-2">
                <p className="text-[9px] uppercase tracking-[0.06em] text-muted">
                  Найдено
                </p>
                <p className="mt-1 text-sm font-semibold text-cherry-soft tabular-nums">
                  {formatNumber(liveStats.found)}
                </p>
              </div>
              <div className="rounded-lg border border-line/70 bg-card/60 px-2.5 py-2">
                <p className="text-[9px] uppercase tracking-[0.06em] text-muted">
                  Исключено
                </p>
                <p className="mt-1 text-sm font-semibold text-warning tabular-nums">
                  {formatNumber(liveStats.filtered)}
                </p>
              </div>
            </div>
          </div>

          {error ? (
            <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-cherry/30 bg-cherry/[0.07] px-3.5 py-3">
              <CircleAlert size={15} className="mt-0.5 shrink-0 text-cherry-soft" />
              <div>
                <p className="text-xs font-medium text-ink">
                  Не удалось запустить поиск
                </p>
                <p className="mt-0.5 text-[11px] leading-5 text-muted">
                  {error}
                </p>
              </div>
            </div>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button
              size="lg"
              onClick={startSearch}
              disabled={running}
              className="min-w-[180px]"
            >
              {running ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Play size={15} />
              )}
              {running
                ? 'Идёт поиск…'
                : status === 'done'
                  ? 'Запустить ещё раз'
                  : 'Запустить поиск'}
            </Button>
            <Link
              to="/"
              className={buttonVariants({ variant: 'secondary', size: 'lg' })}
            >
              Открыть дашборд
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="mt-4 overflow-hidden rounded-lg border border-line bg-background/50">
            <div className="flex items-center justify-between border-b border-line/60 px-3 py-2">
              <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.06em] text-muted">
                <Radar size={11} />
                Журнал поиска
              </p>
              {logs.length ? (
                <span className="text-[9px] text-muted/60">
                  {logs.length} {pluralize(logs.length, 'шаг', 'шага', 'шагов')}
                </span>
              ) : null}
            </div>
            <div className="max-h-40 space-y-1.5 overflow-y-auto px-3 py-2.5 font-mono text-[10px] leading-4">
              {logs.length ? (
                logs.map((entry, index) => (
                  <div
                    key={`${entry.text}-${index}`}
                    className="flex items-start gap-2"
                  >
                    {entry.tone === 'success' ? (
                      <CheckCircle2
                        size={11}
                        className="mt-0.5 shrink-0 text-success"
                      />
                    ) : (
                      <span className="mt-[3px] h-1 w-1 shrink-0 rounded-full bg-cherry-soft" />
                    )}
                    <span
                      className={
                        entry.tone === 'success'
                          ? 'text-success'
                          : 'text-muted'
                      }
                    >
                      {entry.text}
                    </span>
                  </div>
                ))
              ) : (
                <p className="py-1 text-muted/60">
                  Журнал появится после запуска поиска.
                </p>
              )}
              {running ? (
                <div className="flex items-center gap-2 text-muted/70">
                  <Loader2 size={10} className="animate-spin" />
                  <span>Обработка…</span>
                </div>
              ) : null}
            </div>
          </div>

          {result ? (
            <div className="lh-slide-up mt-4 rounded-xl border border-success/25 bg-success/[0.045] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md border border-success/25 bg-success/10 text-success">
                    <Sparkles size={13} />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-ink">
                      Найдено {result.leads.length}{' '}
                      {pluralize(result.leads.length, 'лид', 'лида', 'лидов')}
                    </p>
                    <p className="text-[10px] text-muted">
                      Отфильтровано стоп-словами: {result.filteredCount} ·
                      Проверено: {formatNumber(result.scanned)}
                    </p>
                  </div>
                </div>
                <Link
                  to="/"
                  className="inline-flex items-center gap-1 text-[11px] text-success transition-colors hover:text-ink"
                >
                  Смотреть в дашборде
                  <ArrowRight size={11} />
                </Link>
              </div>

              <div className="mt-3 max-h-[188px] space-y-1.5 overflow-y-auto">
                {result.leads.slice(0, 8).map((lead) => (
                  <div
                    key={lead.id}
                    className="flex items-start gap-2 rounded-lg border border-line/60 bg-card/50 px-2.5 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-ink/90">
                        {lead.name}
                        <span className="text-[9px] font-normal text-muted">
                          {lead.handle}
                        </span>
                        <PriorityBadge
                          priority={lead.priority}
                          className="px-1 py-0 text-[9px]"
                        />
                      </p>
                      <p className="mt-0.5 truncate text-[10px] text-muted">
                        {truncate(lead.message, 90)}
                      </p>
                    </div>
                    <span className="shrink-0 max-w-[110px] truncate rounded border border-line/70 px-1.5 py-0.5 text-[9px] text-muted">
                      {lead.sourceName}
                    </span>
                  </div>
                ))}
              </div>

              {result.filteredExamples?.length ? (
                <details className="mt-3 text-[10px] text-muted">
                  <summary className="cursor-pointer select-none transition-colors hover:text-ink">
                    Примеры отфильтрованных сообщений (
                    {result.filteredExamples.length})
                  </summary>
                  <ul className="mt-2 space-y-1 border-t border-line/60 pt-2">
                    {result.filteredExamples.map((example, index) => (
                      <li
                        key={`${example}-${index}`}
                        className="line-through decoration-cherry/40"
                      >
                        {example}
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </div>
          ) : null}
        </div>
      </Card>

      <div className="space-y-4">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold tracking-tight text-ink">
                Параметры поиска
              </h3>
              <p className="mt-1 text-[11px] text-muted">
                Симуляция использует только активные настройки
              </p>
            </div>
            <Badge
              className={cn(
                isConfigured
                  ? 'border-success/25 bg-success/10 text-success'
                  : 'border-warning/25 bg-warning/10 text-warning',
              )}
            >
              {isConfigured ? 'Готово' : 'Не настроено'}
            </Badge>
          </div>
          <div className="mt-3 space-y-0.5">
            <ConfigRow
              icon={Hash}
              label="Ключевые слова"
              value={activeKeywords.length}
              hint={`${activeKeywords.length} из ${keywords.length} активны`}
              onClick={() => onGoToTab('keywords')}
            />
            <ConfigRow
              icon={Radar}
              label="Источники"
              value={activeSources.length}
              hint={`${activeSources.length} из ${sources.length} на мониторинге`}
              onClick={() => onGoToTab('sources')}
            />
            <ConfigRow
              icon={ScanSearch}
              label="Стоп-слова"
              value={stopwords.length}
              hint={
                stopwords.length
                  ? `${stopwords.length} ${pluralize(stopwords.length, 'слово', 'слова', 'слов')} в фильтре`
                  : 'Фильтр не настроен'
              }
              onClick={() => onGoToTab('stopwords')}
            />
          </div>
          {!isConfigured ? (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-warning/25 bg-warning/[0.06] px-3 py-2.5">
              <Info size={13} className="mt-0.5 shrink-0 text-warning" />
              <p className="text-[10px] leading-4 text-muted">
                Для запуска нужен хотя бы один активный источник и одно
                ключевое слово.
              </p>
            </div>
          ) : null}
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold tracking-tight text-ink">
            Последний запуск
          </h3>
          {lastRun ? (
            <div className="mt-3">
              <div className="flex items-center gap-2 text-[11px] text-muted">
                <Clock3 size={12} />
                {formatDateTime(lastRun.at)}
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <div className="rounded-lg border border-line/70 bg-surface/50 px-2.5 py-2">
                  <p className="text-[9px] uppercase tracking-[0.06em] text-muted">
                    Найдено
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink tabular-nums">
                    {lastRun.found}
                  </p>
                </div>
                <div className="rounded-lg border border-line/70 bg-surface/50 px-2.5 py-2">
                  <p className="text-[9px] uppercase tracking-[0.06em] text-muted">
                    Отсеяно
                  </p>
                  <p className="mt-1 text-sm font-semibold text-warning tabular-nums">
                    {lastRun.filtered}
                  </p>
                </div>
                <div className="rounded-lg border border-line/70 bg-surface/50 px-2.5 py-2">
                  <p className="text-[9px] uppercase tracking-[0.06em] text-muted">
                    Проверено
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink tabular-nums">
                    {formatNumber(lastRun.scanned)}
                  </p>
                </div>
              </div>
              {lastRun.keywords?.length ? (
                <p className="mt-3 line-clamp-2 text-[10px] leading-4 text-muted">
                  Ключевые слова:{' '}
                  <span className="text-ink/70">
                    {lastRun.keywords.join(', ')}
                  </span>
                </p>
              ) : null}
            </div>
          ) : (
            <EmptyState
              icon={Clock3}
              title="Поисков ещё не было"
              description="Запустите первую симуляцию, чтобы увидеть статистику."
              compact
            />
          )}
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold tracking-tight text-ink">
            Как работает демо
          </h3>
          <ol className="mt-3 space-y-3">
            {[
              'Движок берёт активные ключевые слова и источники из настроек.',
              'Генерирует реалистичные сообщения и проверяет их по стоп-словам.',
              'Подходящие лиды добавляются в дашборд и аналитику автоматически.',
            ].map((text, index) => (
              <li key={text} className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-cherry/30 bg-cherry/10 text-[9px] font-semibold text-cherry-soft">
                  {index + 1}
                </span>
                <p className="text-[11px] leading-5 text-muted">{text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-4 rounded-lg border border-line bg-surface/50 px-3 py-2.5">
            <p className="flex items-start gap-2 text-[10px] leading-4 text-muted">
              <Info size={12} className="mt-0.5 shrink-0 text-cherry-soft" />
              Это frontend-демонстрация продукта. Реальные подключения к
              социальным сетям не выполняются — данные генерируются локально в
              браузере.
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
