import { forwardRef } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/utils'

export const Input = forwardRef(function Input({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(
        'h-9 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 hover:border-line/80 focus:border-cherry/50 focus:ring-2 focus:ring-cherry/20 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
})

export const Textarea = forwardRef(function Textarea(
  { className, ...props },
  ref,
) {
  return (
    <textarea
      ref={ref}
      className={cn(
        'w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm leading-6 text-ink outline-none transition-colors placeholder:text-muted/60 hover:border-line/80 focus:border-cherry/50 focus:ring-2 focus:ring-cherry/20 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
})

export const Select = forwardRef(function Select(
  { className, children, ...props },
  ref,
) {
  return (
    <div className="relative w-full">
      <select
        ref={ref}
        className={cn(
          'h-9 w-full appearance-none rounded-lg border border-line bg-surface px-3 pr-8 text-sm text-ink outline-none transition-colors hover:border-line/80 focus:border-cherry/50 focus:ring-2 focus:ring-cherry/20 disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        size={14}
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted"
      />
    </div>
  )
})

export function Label({ className, children, required, ...props }) {
  return (
    <label
      className={cn(
        'mb-1.5 flex items-center gap-1 text-xs font-medium text-ink/90',
        className,
      )}
      {...props}
    >
      {children}
      {required ? <span className="text-cherry-soft">*</span> : null}
    </label>
  )
}

export function FieldError({ children }) {
  if (!children) return null
  return <p className="mt-1.5 text-[11px] leading-4 text-cherry-soft">{children}</p>
}
