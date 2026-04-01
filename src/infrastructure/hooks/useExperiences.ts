import { useState, useCallback, useEffect } from 'react'
import { useWorkspaceStore } from '@/infrastructure/stores/useWorkspaceStore'
import { LocalFileSystemAdapter } from '@/infrastructure/adapters/LocalFileSystemAdapter'
import type { Experience } from '@/domain/entities/Experience'

/**
 * useExperiences — Infrastructure Hook
 * 
 * Manages the collection of experiences stored in the local workspace.
 * Reacts to changes in the workspace handle and provides CRUD synchronization.
 */
export function useExperiences() {
  const { directoryHandle, isAuthorized } = useWorkspaceStore()
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchExperiences = useCallback(async () => {
    if (!directoryHandle || !isAuthorized) return

    setIsLoading(true)
    setError(null)
    try {
      const adapter = new LocalFileSystemAdapter(directoryHandle)
      const all = await adapter.findAll()
      // Sort by updatedAt descending
      setExperiences(all.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()))
    } catch (err: any) {
      console.error('Failed to fetch experiences:', err)
      setError('No se pudieron leer los archivos del workspace.')
    } finally {
      setIsLoading(false)
    }
  }, [directoryHandle, isAuthorized])

  // Initial load
  useEffect(() => {
    fetchExperiences()
  }, [fetchExperiences])

  const deleteExperience = useCallback(async (id: string) => {
    if (!directoryHandle) return
    try {
      const adapter = new LocalFileSystemAdapter(directoryHandle)
      await adapter.moveToTrash(id)
      setExperiences(prev => prev.filter(e => e.id !== id))
    } catch (err) {
      console.error('Failed to delete experience:', err)
      alert('Error al mover a la papelera.')
    }
  }, [directoryHandle])

  return {
    experiences,
    isLoading,
    error,
    refresh: fetchExperiences,
    deleteExperience
  }
}
