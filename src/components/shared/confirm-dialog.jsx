import { AlertTriangle } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'
import { Button } from '../ui/button'
import { cn } from '../../lib/utils'

export function ConfirmDialog({
  open,
  onOpenChange,
  title = 'Удалить запись?',
  description = 'Это действие нельзя отменить.',
  confirmLabel = 'Удалить',
  cancelLabel = 'Отмена',
  onConfirm,
  variant = 'danger',
  icon: Icon = AlertTriangle,
  className,
}) {
  const handleConfirm = () => {
    onConfirm?.()
    onOpenChange?.(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn('max-w-md', className)}>
        <DialogHeader>
          <div
            className={cn(
              'mb-2 flex h-9 w-9 items-center justify-center rounded-lg border',
              variant === 'danger'
                ? 'border-cherry/30 bg-cherry/10 text-cherry-soft'
                : 'border-warning/25 bg-warning/10 text-warning',
            )}
          >
            <Icon size={17} />
          </div>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onOpenChange?.(false)}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={variant === 'danger' ? 'danger' : 'default'}
            size="sm"
            onClick={handleConfirm}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
