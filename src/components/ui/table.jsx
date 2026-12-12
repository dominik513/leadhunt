import { forwardRef } from 'react'
import { cn } from '../../lib/utils'

export const Table = forwardRef(function Table({ className, ...props }, ref) {
  return (
    <div className="relative w-full overflow-x-auto">
      <table
        ref={ref}
        className={cn('w-full caption-bottom text-sm', className)}
        {...props}
      />
    </div>
  )
})

export const TableHeader = forwardRef(function TableHeader(
  { className, ...props },
  ref,
) {
  return (
    <thead
      ref={ref}
      className={cn('[&_tr]:border-b [&_tr]:border-line', className)}
      {...props}
    />
  )
})

export const TableBody = forwardRef(function TableBody(
  { className, ...props },
  ref,
) {
  return (
    <tbody
      ref={ref}
      className={cn('[&_tr:last-child]:border-0', className)}
      {...props}
    />
  )
})

export const TableRow = forwardRef(function TableRow(
  { className, ...props },
  ref,
) {
  return (
    <tr
      ref={ref}
      className={cn(
        'border-b border-line/60 transition-colors hover:bg-white/[0.022]',
        className,
      )}
      {...props}
    />
  )
})

export const TableHead = forwardRef(function TableHead(
  { className, ...props },
  ref,
) {
  return (
    <th
      ref={ref}
      className={cn(
        'h-9 whitespace-nowrap px-4 text-left align-middle text-[11px] font-medium uppercase tracking-[0.06em] text-muted/80',
        className,
      )}
      {...props}
    />
  )
})

export const TableCell = forwardRef(function TableCell(
  { className, ...props },
  ref,
) {
  return (
    <td
      ref={ref}
      className={cn('px-4 py-3 align-middle text-ink/90', className)}
      {...props}
    />
  )
})
