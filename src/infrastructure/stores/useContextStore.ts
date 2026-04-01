import { create } from 'zustand'
import type { Experience } from '@/domain/entities/Experience'

interface ContextState {
  selectedIds: string[]
  selectedExperiences: Experience[]
  toggleSelect: (experience: Experience) => void
  clearContext: () => void
}

/**
 * useContextStore — Infrastructure Store
 * 
 * Manages the "Manual RAG" context. Remembers which experiences
 * the user has selected to feed into the IA Matcher (Job Description).
 */
export const useContextStore = create<ContextState>((set) => ({
  selectedIds: [],
  selectedExperiences: [],

  toggleSelect: (experience: Experience) => set((state) => {
    const isSelected = state.selectedIds.includes(experience.id)
    
    if (isSelected) {
      return {
        selectedIds: state.selectedIds.filter(id => id !== experience.id),
        selectedExperiences: state.selectedExperiences.filter(e => e.id !== experience.id)
      }
    } else {
      return {
        selectedIds: [...state.selectedIds, experience.id],
        selectedExperiences: [...state.selectedExperiences, experience]
      }
    }
  }),

  clearContext: () => set({ selectedIds: [], selectedExperiences: [] })
}))
