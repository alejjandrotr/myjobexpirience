import { cn } from '@/infrastructure/ui/utils/cn'

type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger'

interface BadgeProps {
  variant?: BadgeVariant
  children: React.ReactNode
  className?: string
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-surface-800 text-surface-100',
  primary: 'bg-primary-900 text-primary-300',
  success: 'bg-green-900 text-green-300',
  warning: 'bg-amber-900 text-amber-300',
  danger: 'bg-red-900 text-red-300',
}

/**
 * Badge — Atom
 *
 * Displays a small status label or tag.
 * Used for ExperienceType chips, tags, and status indicators.
 */
export function Badge({ variant = 'default', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        variantStyles[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}
