import { useState } from 'react'
import { Button } from '@/infrastructure/ui/components/global/atoms/Button'
import { MarkdownEditor } from '@/infrastructure/ui/components/global/molecules/MarkdownEditor'
import { Sparkles, RefreshCw, CheckCheck, MessageSquare } from 'lucide-react'
import type { AIRefinementResult, AISuggestion } from '@/domain/entities/AIRefinement'

interface AIRefinementPanelProps {
  result: AIRefinementResult
  isIterating: boolean
  onIterate: (currentText: string, suggestions: AISuggestion[]) => void
  onAccept: (finalText: string) => void
  onDiscard: () => void
}

/**
 * AIRefinementPanel — Molecule
 *
 * Displays the structured AI refinement result: the polished STAR text
 * in a large MarkdownEditor, and any follow-up suggestion questions below.
 * Supports conversational iteration before accepting the final text.
 */
export function AIRefinementPanel({
  result,
  isIterating,
  onIterate,
  onAccept,
  onDiscard
}: AIRefinementPanelProps) {
  const [editableText, setEditableText] = useState(result.refinedText)
  const [suggestions, setSuggestions] = useState<AISuggestion[]>(result.suggestions)

  // Sync state when the result object changes (after an iteration)
  if (result.refinedText !== editableText && !isIterating) {
    setEditableText(result.refinedText)
    setSuggestions(result.suggestions)
  }

  const handleAnswerChange = (id: string, answer: string) => {
    setSuggestions(prev => prev.map(s => s.id === id ? { ...s, answer } : s))
  }

  const hasAnswers = suggestions.some(s => s.answer.trim())

  return (
    <div className="flex flex-col gap-6 w-full animate-in slide-in-from-bottom-4 duration-500">
      
      {/* Panel Header */}
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-primary-600/20 text-primary-400">
          <Sparkles size={20} />
        </div>
        <div>
          <h3 className="font-bold text-xl text-white">Propuesta STAR de la IA</h3>
          <p className="text-xs text-surface-400">Previsualiza, edita y responde las sugerencias para mejorar el resultado.</p>
        </div>
      </div>

      {/* Refined Text — Large MarkdownEditor */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold uppercase tracking-widest text-primary-400">
          Texto Refinado
        </span>
        <MarkdownEditor
          value={editableText}
          onChange={setEditableText}
          minHeight="50vh"
          placeholder="El texto refinado aparecerá aquí..."
          className="border-primary-500/20 shadow-[inset_0_0_30px_rgba(139,92,246,0.07)]"
        />
      </div>

      {/* Suggestions Section */}
      {suggestions.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 text-surface-400">
            <MessageSquare size={16} />
            <span className="text-xs font-bold uppercase tracking-widest">
              Sugerencias de la IA ({suggestions.length})
            </span>
            <div className="flex-1 h-px bg-surface-800" />
          </div>
          <p className="text-xs text-surface-500 -mt-1">
            Responde las preguntas que puedas. La IA integrará tus respuestas para mejorar el texto. Son opcionales.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {suggestions.map((suggestion) => (
              <SuggestionCard
                key={suggestion.id}
                suggestion={suggestion}
                onAnswerChange={(answer) => handleAnswerChange(suggestion.id, answer)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-between border-t border-surface-800 pt-4">
        <Button variant="ghost" onClick={onDiscard}>
          Descartar
        </Button>
        <div className="flex gap-3">
          {suggestions.length > 0 && (
            <Button
              variant="secondary"
              onClick={() => onIterate(editableText, suggestions)}
              isLoading={isIterating}
              disabled={!hasAnswers || isIterating}
              leftIcon={<RefreshCw size={16} />}
            >
              Actualizar con respuestas
            </Button>
          )}
          <Button
            onClick={() => onAccept(editableText)}
            leftIcon={<CheckCheck size={18} />}
          >
            Aplicar Reformateo
          </Button>
        </div>
      </div>
    </div>
  )
}

interface SuggestionCardProps {
  suggestion: AISuggestion
  onAnswerChange: (answer: string) => void
}

function SuggestionCard({ suggestion, onAnswerChange }: SuggestionCardProps) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-surface-800 bg-surface-900/40 p-4 transition-colors focus-within:border-primary-500/40">
      <p className="text-sm text-surface-200 leading-relaxed font-medium">
        <span className="text-primary-400 mr-1">?</span>
        {suggestion.question}
      </p>
      <textarea
        value={suggestion.answer}
        onChange={(e) => onAnswerChange(e.target.value)}
        placeholder="Tu respuesta (opcional)..."
        rows={2}
        className="w-full resize-none bg-surface-950/50 rounded-lg border border-surface-800 p-2 text-sm text-surface-50 outline-none placeholder:text-surface-600 focus:border-primary-500/50 transition-colors"
      />
    </div>
  )
}
