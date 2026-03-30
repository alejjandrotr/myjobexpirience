import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merges Tailwind CSS classes safely, resolving conflicts.
 * Follows the pattern defined in `skills/tailwind-css.md`.
 *
 * @example cn('px-4 py-2', condition && 'bg-primary-500')
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
