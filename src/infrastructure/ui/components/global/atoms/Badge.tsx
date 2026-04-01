import { cn } from '@/infrastructure/ui/utils/cn'
import { type HTMLAttributes } from 'react'

type BadgeVariant = 'primary' | 'secondary' | 'outline' | 'ghost'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

const variantStyles: Record<BadgeVariant, string> = {
  primary: 'bg-primary-500/10 text-primary-400 border-primary-500/20',
  secondary: 'bg-surface-800 text-surface-200 border-surface-700',
  outline: 'bg-transparent text-surface-400 border-surface-800',
  ghost: 'bg-surface-900/40 text-surface-400 border-surface-800/50 hover:bg-surface-800/40'
}

/**
 * Badge — Atom
 * 
 * Displays a small status label or tag.
 */
export function Badge({ variant = 'primary', children, className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold transition-colors',
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}
