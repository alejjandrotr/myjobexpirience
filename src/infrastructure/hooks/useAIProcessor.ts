import { useState, useCallback } from 'react'
import { GeminiAIAdapter } from '@/infrastructure/adapters/GeminiAIAdapter'

/**
 * useAIProcessor — Infrastructure Hook
 * 
 * Manages the AI processing lifecycle (Refining, Matching).
 * Uses the API Key stored in localStorage to initialize the adapter.
 */
export function useAIProcessor() {
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<string | null>(null)

  const getAdapter = useCallback(() => {
    const apiKey = localStorage.getItem('experience_hub_gemini_key')
    if (!apiKey) throw new Error('API Key no configurada.')
    return new GeminiAIAdapter(apiKey)
  }, [])

  const refine = useCallback(async (rawText: string) => {
    if (!rawText.trim()) return
    
    setIsProcessing(true)
    setError(null)
    setResult(null)

    try {
      const adapter = getAdapter()
      const structured = await adapter.refineExperience(rawText)
      setResult(structured)
      return structured
    } catch (err: any) {
      setError(err.message || 'Error al refinar la experiencia.')
      return undefined
    } finally {
      setIsProcessing(false)
    }
  }, [getAdapter])

  const clearResult = useCallback(() => {
    setResult(null)
    setError(null)
  }, [])

  return {
    isProcessing,
    error,
    result,
    refine,
    clearResult
  }
}
