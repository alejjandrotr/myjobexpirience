import type { Experience, ExperienceType } from '@/domain/entities/Experience'
import type { ExperienceRepository } from '@/application/ports/ExperienceRepository'

export interface CaptureExperienceInput {
  type: ExperienceType
  title: string
  content: string
  projectName?: string
  year?: number
  linkedProjectId?: string
  tags?: string[]
}

/**
 * captureExperience — Application layer use case
 *
 * Orchestrates the capturing and initial persistence of a new experience.
 * Delegates storage to the ExperienceRepository port (injected at call-time).
 */
export async function captureExperience(
  input: CaptureExperienceInput,
  repository: ExperienceRepository,
): Promise<Experience> {
  const now = new Date()

  const experience: Experience = {
    id: crypto.randomUUID(),
    type: input.type,
    title: input.title,
    content: input.content,
    projectName: input.projectName,
    year: input.year,
    linkedProjectId: input.linkedProjectId,
    tags: input.tags ?? [],
    createdAt: now,
    updatedAt: now,
  }

  await repository.save(experience)
  return experience
}
