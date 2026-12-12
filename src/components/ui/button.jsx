import { forwardRef } from 'react'
import { cva } from 'class-variance-authority'
import { cn } from '../../lib/utils'

const buttonVariants = cva(
  'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cherry/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default:
          'bg-cherry text-white shadow-[0_1px_0_rgba(255,255,255,0.12)_inset] hover:bg-cherry-strong active:scale-[0.985]',
        secondary:
          'border border-line bg-white/[0.035] text-ink hover:border-cherry/35 hover:bg-white/[0.06] active:scale-[0.985]',
        outline:
          'border border-line bg-transparent text-ink hover:border-cherry-soft/40 hover:bg-cherry/[0.06] hover:text-cherry-soft',
        ghost:
          'text-muted hover:bg-white/[0.05] hover:text-ink active:scale-[0.985]',
        danger:
          'bg-red-600/90 text-white hover:bg-red-500 active:scale-[0.985]',
        success:
          'bg-success/15 text-success border border-success/25 hover:bg-success/20',
      },
      size: {
        default: 'h-9 px-3.5',
        sm: 'h-8 px-3 text-xs',
        xs: 'h-7 px-2.5 text-xs',
        lg: 'h-10 px-5',
        icon: 'h-8 w-8',
        'icon-sm': 'h-7 w-7',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export const Button = forwardRef(function Button(
  { className, variant, size, type = 'button', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
})

export { buttonVariants }
