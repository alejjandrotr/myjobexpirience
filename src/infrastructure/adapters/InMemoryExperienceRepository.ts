import type { Experience } from '@/domain/entities/Experience'
import type { ExperienceRepository } from '@/application/ports/ExperienceRepository'

/**
 * InMemoryExperienceRepository — Infrastructure (Test/Dev) Adapter
 *
 * A temporary in-memory implementation of ExperienceRepository.
 * This will be replaced by a LocalFileSystemAdapter when the FS adapter is built.
 * Used during early development and unit tests.
 */
export class InMemoryExperienceRepository implements ExperienceRepository {
  private store: Map<string, Experience> = new Map()

  async findAll(): Promise<Experience[]> {
    return [...this.store.values()].filter((e) => !e.deletedAt)
  }

  async findById(id: string): Promise<Experience | null> {
    return this.store.get(id) ?? null
  }

  async save(experience: Experience): Promise<void> {
    this.store.set(experience.id, experience)
  }

  async update(experience: Experience): Promise<void> {
    if (!this.store.has(experience.id)) {
      throw new Error(`Experience ${experience.id} not found`)
    }
    this.store.set(experience.id, { ...experience, updatedAt: new Date() })
  }

  async moveToTrash(id: string): Promise<void> {
    const experience = this.store.get(id)
    if (!experience) throw new Error(`Experience ${id} not found`)
    this.store.set(id, { ...experience, deletedAt: new Date() })
  }

  async deleteForever(id: string): Promise<void> {
    this.store.delete(id)
  }

  async findTrashed(): Promise<Experience[]> {
    return [...this.store.values()].filter((e) => !!e.deletedAt)
  }

  async restore(id: string): Promise<void> {
    const experience = this.store.get(id)
    if (!experience) throw new Error(`Experience ${id} not found`)
    const { deletedAt: _removed, ...restored } = experience
    this.store.set(id, { ...restored, updatedAt: new Date() })
  }
}
