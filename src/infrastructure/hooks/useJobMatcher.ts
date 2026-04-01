import { useState, useCallback } from 'react'
import { GeminiAIAdapter } from '@/infrastructure/adapters/GeminiAIAdapter'
import { useContextStore } from '@/infrastructure/stores/useContextStore'

/**
 * useJobMatcher — Infrastructure Hook
 * 
 * Orchestrates the AI matching process between a Job Description
 * and the user's selected professional context.
 */
export function useJobMatcher() {
  const { selectedExperiences } = useContextStore()
  const [isMatching, setIsMatching] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const match = useCallback(async (jobDescription: string) => {
    if (!jobDescription.trim() || selectedExperiences.length === 0) {
      setError('Se requiere una Job Description y al menos una experiencia seleccionada.')
      return
    }

    setIsMatching(true)
    setError(null)
    setResult(null)

    try {
      const apiKey = localStorage.getItem('experience_hub_gemini_key')
      if (!apiKey) throw new Error('API Key de Gemini no configurada.')

      const adapter = new GeminiAIAdapter(apiKey)
      
      // Construct context string from selected experiences
      const contextString = selectedExperiences
        .map(e => `[${e.type.toUpperCase()}] ${e.title}\n${e.content}`)
        .join('\n\n---\n\n')

      const report = await adapter.evaluateMatch(contextString, jobDescription)
      setResult(report)
    } catch (err: any) {
      console.error('Matching Error:', err)
      setError(err.message || 'Error inesperado al realizar el match.')
    } finally {
      setIsMatching(false)
    }
  }, [selectedExperiences])

  const reset = () => {
    setResult(null)
    setError(null)
    setIsMatching(false)
  }

  return {
    match,
    isMatching,
    result,
    error,
    reset
  }
}
