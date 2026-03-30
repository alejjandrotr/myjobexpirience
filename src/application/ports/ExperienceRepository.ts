import type { Experience } from '@/domain/entities/Experience'

/**
 * ExperienceRepository Port — Domain layer
 *
 * Defines the contract that any persistence adapter MUST implement.
 * The Application layer depends ONLY on this interface, never on the
 * concrete adapter (LocalFileSystemAdapter, etc.).
 */
export interface ExperienceRepository {
  findAll(): Promise<Experience[]>
  findById(id: string): Promise<Experience | null>
  save(experience: Experience): Promise<void>
  update(experience: Experience): Promise<void>
  /** Moves item to the trash (papelera) — soft delete */
  moveToTrash(id: string): Promise<void>
  /** Permanently deletes from trash */
  deleteForever(id: string): Promise<void>
  findTrashed(): Promise<Experience[]>
  restore(id: string): Promise<void>
}
