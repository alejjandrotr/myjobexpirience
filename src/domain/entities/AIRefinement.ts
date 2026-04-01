/**
 * AISuggestion — Domain Entity
 *
 * Represents a single follow-up question from the AI, asking the user
 * to provide more specific information to improve the refined text.
 * Answers are optional; the user can ignore suggestions they can't answer.
 */
export interface AISuggestion {
  id: string
  /** The question posed by the AI (e.g., "How many users benefited from this?") */
  question: string
  /** The user's response. Empty string initially. */
  answer: string
}

/**
 * AIRefinementResult — Domain Entity
 *
 * The structured output from the AI refinement process. Separates the
 * generated text from any follow-up clarifications needed.
 *
 * INVARIANT: `refinedText` MUST NOT contain placeholders like [Insert here].
 * Any missing data is captured as a `suggestion` instead.
 */
export interface AIRefinementResult {
  /** The polished STAR-format text. No placeholders allowed. */
  refinedText: string
  /** Optional follow-up questions to improve the text further. */
  suggestions: AISuggestion[]
}
