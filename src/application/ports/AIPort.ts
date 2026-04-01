export interface AIPort {
  /**
   * Refines raw text into a structured, professional format (e.g., STAR).
   * @param rawText - The unpolished experience/anecdote.
   * @returns The polished, structured content in Markdown.
   */
  refineExperience(rawText: string): Promise<string>
  
  /**
   * Evaluates the match between an experience context and a Job Description.
   */
  evaluateMatch(context: string, jobDescription: string): Promise<string>

  /**
   * Sets the API Key for the session.
   */
  setApiKey(key: string): void
}
