import { cn } from '@/infrastructure/ui/utils/cn'

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  hint?: string
  error?: string
}

/**
 * Textarea — Atom
 *
 * Controlled text area for multi-line input (anecdote capture, ideas).
 * Includes an optional label, hint, and error state as per a11y standards.
 */
export function Textarea({ label, hint, error, className, id, ...props }: TextareaProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-surface-100">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        aria-invalid={!!error}
        className={cn(
          'w-full min-h-32 rounded-lg px-3 py-2 text-sm',
          'bg-surface-800 text-surface-50 placeholder:text-surface-100/50',
          'border border-surface-700',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-950',
          'transition-colors duration-150 resize-y',
          error && 'border-red-500 focus-visible:ring-red-500',
          className,
        )}
        {...props}
      />
      {hint && !error && (
        <p id={`${inputId}-hint`} className="text-xs text-surface-100/70">{hint}</p>
      )}
      {error && (
        <p id={`${inputId}-error`} role="alert" className="text-xs text-red-400">{error}</p>
      )}
    </div>
  )
}
