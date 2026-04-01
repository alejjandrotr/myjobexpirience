import { useState, useCallback } from 'react'
import { GeminiAIAdapter } from '@/infrastructure/adapters/GeminiAIAdapter'
import type { AIRefinementResult, AISuggestion } from '@/domain/entities/AIRefinement'

/**
 * useAIProcessor — Infrastructure Hook
 *
 * Manages the full conversational AI refinement lifecycle.
 * Uses the API Key stored in localStorage to initialize the adapter.
 */
export function useAIProcessor() {
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [refinementResult, setRefinementResult] = useState<AIRefinementResult | null>(null)

  const getAdapter = useCallback(() => {
    const apiKey = localStorage.getItem('experience_hub_gemini_key')
    if (!apiKey) throw new Error('API Key no configurada.')
    return new GeminiAIAdapter(apiKey)
  }, [])

  /** First refinement turn: raw text → structured AIRefinementResult */
  const refine = useCallback(async (rawText: string): Promise<AIRefinementResult | undefined> => {
    if (!rawText.trim()) return
    setIsProcessing(true)
    setError(null)

    try {
      const adapter = getAdapter()
      const aiRefinementResult = await adapter.refineExperience(rawText)
      setRefinementResult(aiRefinementResult)
      return aiRefinementResult
    } catch (err: any) {
      setError(err.message || 'Error al refinar la experiencia.')
      return undefined
    } finally {
      setIsProcessing(false)
    }
  }, [getAdapter])

  /** Iterative turn: current text + user answers → improved AIRefinementResult */
  const iterate = useCallback(async (
    currentRefinedText: string,
    suggestions: AISuggestion[]
  ): Promise<AIRefinementResult | undefined> => {
    if (!currentRefinedText.trim()) return
    setIsProcessing(true)
    setError(null)

    try {
      const adapter = getAdapter()
      const answeredSuggestions = suggestions
        .filter(s => s.answer.trim())
        .map(s => ({ question: s.question, answer: s.answer }))

      const aiRefinementResult = await adapter.iterateRefinement(currentRefinedText, answeredSuggestions)
      setRefinementResult(aiRefinementResult)
      return aiRefinementResult
    } catch (err: any) {
      setError(err.message || 'Error al actualizar el refinamiento.')
      return undefined
    } finally {
      setIsProcessing(false)
    }
  }, [getAdapter])

  const evaluateMatch = useCallback(async (context: string, jobDescription: string): Promise<string | undefined> => {
    setIsProcessing(true)
    setError(null)
    try {
      const adapter = getAdapter()
      return await adapter.evaluateMatch(context, jobDescription)
    } catch (err: any) {
      setError(err.message || 'Error al evaluar el match.')
      return undefined
    } finally {
      setIsProcessing(false)
    }
  }, [getAdapter])

  const clearResult = useCallback(() => {
    setRefinementResult(null)
    setError(null)
  }, [])

  return {
    isProcessing,
    error,
    refinementResult,
    refine,
    iterate,
    evaluateMatch,
    clearResult
  }
}
