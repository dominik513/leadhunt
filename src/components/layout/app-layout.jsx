import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { cn } from '../../lib/utils'
import { useApp } from '../../store/AppContext'
import { Button } from '../ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../ui/dialog'
import { SidebarContent } from './sidebar'

function MobileTopbar({ onOpenMenu }) {
  const { isConfigured } = useApp()
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-background/90 px-4 backdrop-blur-md lg:hidden">
      <span className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-[9px] border border-cherry-soft/20 bg-cherry text-white">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="7" />
            <circle cx="12" cy="12" r="2.5" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeLinecap="round" />
          </svg>
        </span>
        <span className="text-[15px] font-semibold tracking-[0.14em] text-ink">
          LEADHUNT
        </span>
      </span>
      <div className="flex items-center gap-2">
        <span
          className={cn(
            'lh-status-dot h-2 w-2 rounded-full',
            isConfigured ? 'bg-success' : 'bg-warning',
          )}
          title={
            isConfigured ? 'Система активна' : 'Требуется настройка поиска'
          }
        />
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenMenu}
          aria-label="Открыть меню"
        >
          <Menu size={19} />
        </Button>
      </div>
    </header>
  )
}

export function AppLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line bg-[#0d0b0f] lg:block">
        <SidebarContent />
      </aside>

      <div className="min-h-screen lg:pl-64">
        <MobileTopbar onOpenMenu={() => setMenuOpen(true)} />
        <main className="mx-auto w-full max-w-[1560px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="lh-fade-in">{children}</div>
        </main>
      </div>

      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogContent
          showClose={false}
          className="lh-sheet left-0 top-0 flex h-full max-h-none w-[286px] max-w-[85vw] translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-none rounded-r-2xl border-y-0 border-l-0 p-0"
        >
          <DialogTitle className="sr-only">Навигация LEADHUNT</DialogTitle>
          <DialogDescription className="sr-only">
            Основное меню приложения
          </DialogDescription>
          <SidebarContent onNavigate={closeMenu} className="min-h-0 flex-1" />
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={closeMenu}
            aria-label="Закрыть меню"
            className="absolute right-3 top-5 z-10"
          >
            <X size={17} />
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  )
}
