import { describe, it, expect } from 'vitest'
import { captureExperience } from '@/application/use-cases/CaptureExperienceUseCase'
import { InMemoryExperienceRepository } from '@/infrastructure/adapters/InMemoryExperienceRepository'

describe('captureExperience use case', () => {
  it('should save a new experience and return it with a generated id', async () => {
    // Arrange
    const repository = new InMemoryExperienceRepository()

    // Act
    const experience = await captureExperience(
      {
        type: 'anecdote',
        title: 'Fixed a Kubernetes CrashLoopBackOff',
        content: 'The pod was OOMKilled because the memory limit was too low...',
        projectName: 'Platform Migration',
        year: 2024,
        tags: ['kubernetes', 'devops', 'debugging'],
      },
      repository,
    )

    // Assert — identity
    expect(experience.id).toBeDefined()
    expect(experience.id).toHaveLength(36) // UUID v4 format

    // Assert — fields preserved
    expect(experience.title).toBe('Fixed a Kubernetes CrashLoopBackOff')
    expect(experience.type).toBe('anecdote')
    expect(experience.projectName).toBe('Platform Migration')
    expect(experience.year).toBe(2024)
    expect(experience.tags).toEqual(['kubernetes', 'devops', 'debugging'])

    // Assert — persistence
    const saved = await repository.findById(experience.id)
    expect(saved).not.toBeNull()
    expect(saved?.title).toBe(experience.title)
  })

  it('should move an experience to trash (papelera) without deleting it', async () => {
    // Arrange
    const repository = new InMemoryExperienceRepository()
    const experience = await captureExperience(
      { type: 'idea', title: 'Use a queue for email retries', content: '...' },
      repository,
    )

    // Act
    await repository.moveToTrash(experience.id)

    // Assert — not visible in active list
    const activeExperiences = await repository.findAll()
    expect(activeExperiences.find((e) => e.id === experience.id)).toBeUndefined()

    // Assert — visible in trash
    const trashedExperiences = await repository.findTrashed()
    expect(trashedExperiences.find((e) => e.id === experience.id)).toBeDefined()
  })

  it('should restore a trashed experience back to the active list', async () => {
    // Arrange
    const repository = new InMemoryExperienceRepository()
    const experience = await captureExperience(
      { type: 'snippet', title: 'Debounce utility', content: 'function debounce...' },
      repository,
    )
    await repository.moveToTrash(experience.id)

    // Act
    await repository.restore(experience.id)

    // Assert
    const activeExperiences = await repository.findAll()
    const restored = activeExperiences.find((e) => e.id === experience.id)
    expect(restored).toBeDefined()
    expect(restored?.deletedAt).toBeUndefined()
  })

  it('should support optional metadata fields (projectName, year, linkedProjectId)', async () => {
    // Arrange
    const repository = new InMemoryExperienceRepository()

    // Act — without optional fields (low-friction capture)
    const experience = await captureExperience(
      { type: 'learning', title: 'Clean Architecture talk by Uncle Bob', content: '...' },
      repository,
    )

    // Assert — optional fields are undefined, not null
    expect(experience.projectName).toBeUndefined()
    expect(experience.year).toBeUndefined()
    expect(experience.linkedProjectId).toBeUndefined()
  })
})
