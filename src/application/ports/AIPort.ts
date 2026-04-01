import type { AIRefinementResult } from '@/domain/entities/AIRefinement'

export interface AIPort {
  /**
   * Refines raw text into a structured, professional STAR-format result.
   * Returns both the polished text AND any follow-up clarification questions.
   * The refined text MUST NOT contain placeholders; missing data goes to suggestions.
   * @param rawText - The unpolished experience/anecdote from the user.
   */
  refineExperience(rawText: string): Promise<AIRefinementResult>

  /**
   * Takes the current refined text + user answers to suggestions,
   * and returns an improved version of the result.
   * @param currentRefinedText - The current STAR text.
   * @param answeredSuggestions - The suggestions with user-filled answers.
   */
  iterateRefinement(
    currentRefinedText: string,
    answeredSuggestions: { question: string; answer: string }[]
  ): Promise<AIRefinementResult>

  /**
   * Evaluates the match between an experience context and a Job Description.
   */
  evaluateMatch(context: string, jobDescription: string): Promise<string>

  /**
   * Sets the API Key for the session.
   */
  setApiKey(key: string): void
}
