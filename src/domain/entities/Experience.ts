/**
 * Experience entity — Domain layer
 * Pure TypeScript. No external dependencies.
 *
 * Represents a captured professional experience (anecdote).
 * Follows Hexagonal Architecture: no React, no APIs, no SDKs.
 */
export type ExperienceType = 'anecdote' | 'learning' | 'idea' | 'snippet'

export interface Experience {
  readonly id: string
  readonly type: ExperienceType
  title: string
  content: string
  /** Optional — per Autobiógrafo role spec */
  projectName?: string
  /** Optional — per Autobiógrafo role spec */
  year?: number
  /** Optional — link a snippet/idea a un proyecto específico */
  linkedProjectId?: string
  tags: string[]
  createdAt: Date
  updatedAt: Date
  /** If set, the item is in the trash (papelera) */
  deletedAt?: Date
}
