import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import {
  BarChart3,
  ChevronsUpDown,
  Crosshair,
  Download,
  FileText,
  LayoutDashboard,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react'
import { APP_VERSION } from '../../lib/constants'
import { exportBackup } from '../../lib/csv'
import { cn } from '../../lib/utils'
import { useApp } from '../../store/AppContext'
import { useToast } from '../ui/toast'
import { ConfirmDialog } from '../shared/confirm-dialog'
import { SystemPanel } from '../shared/system-status'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'

const NAV_ITEMS = [
  { to: '/', label: 'Дашборд', icon: LayoutDashboard, end: true },
  { to: '/settings', label: 'Настройки поиска', icon: SlidersHorizontal },
  { to: '/templates', label: 'Шаблоны', icon: FileText },
  { to: '/analytics', label: 'Аналитика', icon: BarChart3 },
]

export function Logo({ onClick, className }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      className={cn('group flex items-center gap-2.5', className)}
      aria-label="LEADHUNT — на главную"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-cherry-soft/20 bg-cherry text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-transform duration-200 group-hover:scale-[1.03]">
        <Crosshair size={19} strokeWidth={2.1} />
      </span>
      <span className="min-w-0">
        <span className="block text-[15px] font-semibold leading-4 tracking-[0.14em] text-ink">
          LEADHUNT
        </span>
        <span className="mt-1 block text-[8.5px] font-medium uppercase leading-none tracking-[0.22em] text-muted">
          поиск лидов
        </span>
      </span>
    </Link>
  )
}

export function NavItems({ onNavigate }) {
  return (
    <div className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-all duration-150',
                isActive
                  ? 'bg-cherry/[0.11] text-cherry-soft'
                  : 'text-muted hover:bg-white/[0.035] hover:text-ink',
              )
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={cn(
                    'absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-cherry transition-opacity',
                    isActive ? 'opacity-100' : 'opacity-0',
                  )}
                />
                <Icon
                  size={16}
                  strokeWidth={isActive ? 2.1 : 1.8}
                  className={cn(
                    'shrink-0 transition-colors',
                    isActive
                      ? 'text-cherry-soft'
                      : 'text-muted group-hover:text-ink/80',
                  )}
                />
                <span className="truncate">{item.label}</span>
              </>
            )}
          </NavLink>
        )
      })}
    </div>
  )
}

function ProfileMenu() {
  const app = useApp()
  const toast = useToast()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const handleExport = () => {
    const filename = exportBackup({
      leads: app.leads,
      keywords: app.keywords,
      sources: app.sources,
      stopwords: app.stopwords,
      templates: app.templates,
      lastRun: app.lastRun,
    })
    toast.success('Резервная копия сохранена', filename)
  }

  const handleReset = () => {
    app.resetData()
    toast.success(
      'Демо-данные восстановлены',
      'Лиды, настройки и шаблоны возвращены к исходному состоянию.',
    )
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left outline-none transition-colors hover:bg-white/[0.035] focus-visible:ring-2 focus-visible:ring-cherry/60"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-elevated text-[11px] font-semibold text-cherry-soft">
              АК
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-medium text-ink">
                Алексей Ковалёв
              </span>
              <span className="block truncate text-[10px] text-muted">
                Администратор
              </span>
            </span>
            <ChevronsUpDown size={13} className="shrink-0 text-muted" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" className="w-56">
          <DropdownMenuLabel>Аккаунт</DropdownMenuLabel>
          <div className="px-2 pb-2 text-[11px] leading-4 text-muted">
            alexey@leadhunt.demo
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={handleExport}>
            <Download size={14} className="text-muted" />
            Экспортировать данные
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => setConfirmOpen(true)}
            className="text-cherry-soft focus:bg-cherry/10 focus:text-cherry-soft"
          >
            <RotateCcw size={14} />
            Сбросить демо-данные
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Сбросить демо-данные?"
        description="Все изменения — лиды, ключевые слова, источники, стоп-слова и шаблоны — будут заменены исходным демонстрационным набором. Действие нельзя отменить."
        confirmLabel="Сбросить данные"
        onConfirm={handleReset}
      />
    </>
  )
}

export function SidebarContent({ onNavigate, className }) {
  const { activeSources, isConfigured } = useApp()

  return (
    <div className={cn('flex h-full flex-col', className)}>
      <div className="flex h-[68px] shrink-0 items-center border-b border-line px-5">
        <Logo onClick={onNavigate} />
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5">
        <p className="mb-2 px-3 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-muted/60">
          Рабочее пространство
        </p>
        <NavItems onNavigate={onNavigate} />
      </nav>

      <div className="shrink-0 space-y-3 border-t border-line p-3">
        <SystemPanel
          configured={isConfigured}
          activeSources={activeSources.length}
        />
        <ProfileMenu />
        <div className="flex items-center justify-between px-1 text-[9.5px] text-muted/70">
          <span>LEADHUNT · Демо</span>
          <span className="tabular-nums">v{APP_VERSION}</span>
        </div>
      </div>
    </div>
  )
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line bg-[#0d0b0f] lg:block">
      <SidebarContent />
    </aside>
  )
}
