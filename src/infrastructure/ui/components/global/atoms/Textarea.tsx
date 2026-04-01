import { forwardRef, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/infrastructure/ui/utils/cn'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  hint?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    const textareaId = id || label?.toLowerCase().replace(/\s+/g, '-')
    const errorId = `${textareaId}-error`
    const hintId = `${textareaId}-hint`

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label 
            htmlFor={textareaId}
            className="text-sm font-medium text-surface-100"
          >
            {label}
          </label>
        )}
        
        <textarea
          ref={ref}
          id={textareaId}
          aria-invalid={!!error}
          aria-describedby={cn(
            error ? errorId : undefined,
            hint ? hintId : undefined
          )}
          className={cn(
            "flex min-h-[80px] w-full rounded-xl border border-surface-800 bg-surface-900 px-4 py-3 text-sm text-white ring-offset-surface-950 transition-all placeholder:text-surface-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/40 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-red-500 focus-visible:ring-red-500/40",
            className
          )}
          {...props}
        />

        {error && (
          <p id={errorId} role="alert" className="text-xs font-medium text-red-500">
            {error}
          </p>
        )}
        
        {hint && !error && (
          <p id={hintId} className="text-xs text-surface-400">
            {hint}
          </p>
        )}
      </div>
    )
  }
)

Textarea.displayName = 'Textarea'
