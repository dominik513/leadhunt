import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'
import { cn, uid } from '../../lib/utils'

const ToastContext = createContext(null)

const TOAST_STYLES = {
  success: {
    icon: CheckCircle2,
    iconClass: 'text-success',
    border: 'border-success/25',
  },
  error: {
    icon: AlertCircle,
    iconClass: 'text-cherry-soft',
    border: 'border-cherry/35',
  },
  warning: {
    icon: TriangleAlert,
    iconClass: 'text-warning',
    border: 'border-warning/25',
  },
  info: {
    icon: Info,
    iconClass: 'text-cherry-soft',
    border: 'border-line',
  },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Map())

  const dismiss = useCallback((id) => {
    const timer = timers.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timers.current.delete(id)
    }
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const push = useCallback(
    ({ title, description, variant = 'info', duration = 4200 }) => {
      const id = uid('toast')
      setToasts((current) => [
        ...current.slice(-3),
        { id, title, description, variant },
      ])
      const timer = window.setTimeout(() => dismiss(id), duration)
      timers.current.set(id, timer)
      return id
    },
    [dismiss],
  )

  useEffect(() => {
    const currentTimers = timers.current
    return () => {
      currentTimers.forEach((timer) => clearTimeout(timer))
      currentTimers.clear()
    }
  }, [])

  const toast = useMemo(
    () => ({
      success: (title, description) =>
        push({ title, description, variant: 'success' }),
      error: (title, description) =>
        push({ title, description, variant: 'error' }),
      warning: (title, description) =>
        push({ title, description, variant: 'warning' }),
      info: (title, description) =>
        push({ title, description, variant: 'info' }),
    }),
    [push],
  )

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 sm:bottom-5 sm:right-5"
      >
        {toasts.map((item) => {
          const style = TOAST_STYLES[item.variant] ?? TOAST_STYLES.info
          const Icon = style.icon
          return (
            <div
              key={item.id}
              className={cn(
                'lh-toast-in pointer-events-auto flex items-start gap-3 rounded-xl border bg-card/95 p-3.5 shadow-2xl shadow-black/40 backdrop-blur-md',
                style.border,
              )}
            >
              <Icon
                size={18}
                className={cn('mt-0.5 shrink-0', style.iconClass)}
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium leading-5 text-ink">
                  {item.title}
                </p>
                {item.description ? (
                  <p className="mt-0.5 text-xs leading-5 text-muted">
                    {item.description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="rounded-md p-1 text-muted transition-colors hover:bg-white/5 hover:text-ink"
                aria-label="Закрыть уведомление"
              >
                <X size={14} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast должен использоваться внутри ToastProvider')
  }
  return context
}
