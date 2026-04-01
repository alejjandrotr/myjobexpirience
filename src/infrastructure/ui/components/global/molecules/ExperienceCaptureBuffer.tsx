import { useState, useEffect, useRef } from 'react'
import { Textarea } from '@/infrastructure/ui/components/global/atoms/Textarea'
import { Button } from '@/infrastructure/ui/components/global/atoms/Button'
import { SaveExperienceForm } from '@/infrastructure/ui/components/global/molecules/SaveExperienceForm'
import { useSpeechToText } from '@/infrastructure/hooks/useSpeechToText'
import { Mic, MicOff, Eraser, Sparkles, ArrowRight } from 'lucide-react'
import { cn } from '@/infrastructure/ui/utils/cn'
import type { ExperienceType } from '@/domain/entities/Experience'

interface ExperienceCaptureBufferProps {
  onSave?: (content: string, metadata: { type: ExperienceType, projectName?: string, tags: string[] }) => void
  onRefine?: (content: string) => Promise<string | null>
  initialContent?: string
}

/**
 * ExperienceCaptureBuffer — Molecule
 */
export function ExperienceCaptureBuffer({ 
  onSave, 
  onRefine, 
  initialContent = '' 
}: ExperienceCaptureBufferProps) {
  const [content, setContent] = useState(initialContent)
  const [refinedContent, setRefinedContent] = useState<string | null>(null)
  const [isRefining, setIsRefining] = useState(false)
  const [isSavingMetadata, setIsSavingMetadata] = useState(false)
  
  const { 
    isListening, 
    transcript, 
    interimTranscript, 
    startListening, 
    stopListening, 
    clearTranscript 
  } = useSpeechToText()

  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Append final transcript fragments as they arrive
  useEffect(() => {
    if (transcript) {
      setContent(prev => {
        const lastChar = prev.trim().slice(-1)
        const separator = (lastChar === '' || lastChar === '.' || lastChar === '!' || lastChar === '?') ? ' ' : '. '
        return prev.trim() + separator + transcript.trim()
      })
      clearTranscript()
    }
  }, [transcript, clearTranscript])

  const handleToggleMic = () => {
    if (isListening) stopListening()
    else startListening()
  }

  const handleRefine = async () => {
    if (!onRefine || !content.trim()) return
    setIsRefining(true)
    try {
      const result = await onRefine(content)
      if (result) setRefinedContent(result)
    } finally {
      setIsRefining(false)
    }
  }

  const handleAcceptRefinement = () => {
    if (refinedContent) setContent(refinedContent)
    setRefinedContent(null)
  }

  const handleSaveConfirmed = (metadata: { type: ExperienceType, projectName?: string, tags: string[] }) => {
    onSave?.(content, metadata)
    setIsSavingMetadata(false)
    setContent('')
  }

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value)
  }

  // Save Metadata Form View
  if (isSavingMetadata) {
    return (
      <SaveExperienceForm 
        onSave={handleSaveConfirmed} 
        onCancel={() => setIsSavingMetadata(false)} 
      />
    )
  }

  // AI Suggestion View (Comparison)
  if (refinedContent) {
    return (
      <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center gap-2 text-primary-400 mb-2">
          <Sparkles size={20} />
          <h3 className="font-bold text-xl text-white">Sugerencia de IA (Formato STAR)</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-surface-400">Tu Texto Original</span>
            <div className="p-4 rounded-xl bg-surface-900 border border-surface-800 text-surface-200 text-sm h-64 overflow-y-auto whitespace-pre-wrap">
              {content}
            </div>
          </div>
          
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-primary-500">Propuesta STAR</span>
            <div className="p-4 rounded-xl bg-primary-950/20 border border-primary-500/30 text-white text-sm h-64 overflow-y-auto whitespace-pre-wrap shadow-[inset_0_0_20px_rgba(139,92,246,0.15)]">
              {refinedContent}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <Button variant="ghost" onClick={() => setRefinedContent(null)}>
            Descartar Cambios
          </Button>
          <Button onClick={handleAcceptRefinement} leftIcon={<Sparkles size={18} />}>
            Aplicar Reformateo
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 w-full max-w-4xl mx-auto">
      <div className="relative group">
        <Textarea
          ref={textareaRef}
          label="¿Qué pasó hoy? Escupe tus ideas..."
          placeholder="Escribe o pulsa el micrófono para dictar..."
          value={content}
          onChange={handleContentChange}
          rows={12}
          className="pr-12 text-lg leading-relaxed resize-none focus:ring-primary-500/20"
        />
        
        {/* Interim transcript overlay/hint */}
        {isListening && interimTranscript && (
          <div className="absolute bottom-4 left-4 right-16 p-3 rounded-lg bg-surface-800/80 backdrop-blur-sm border border-primary-500/30 text-surface-200 text-sm animate-pulse">
            <span className="text-primary-400 font-medium mr-2">Escuchando:</span>
            {interimTranscript}
          </div>
        )}

        {/* Recording Visualizer (Decorative) */}
        {isListening && (
          <div className="absolute top-10 right-4 flex gap-1 items-end h-4">
             {[1,2,3,4].map(i => (
               <div 
                 key={i} 
                 className={cn(
                   "w-1 bg-primary-400 rounded-full animate-bounce",
                   i === 1 && "h-2 delay-100",
                   i === 2 && "h-4 delay-200",
                   i === 3 && "h-3 delay-300",
                   i === 4 && "h-2 delay-400"
                 )} 
               />
             ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex gap-2">
          <Button 
            variant={isListening ? 'danger' : 'primary'}
            onClick={handleToggleMic}
            leftIcon={isListening ? <MicOff size={18} /> : <Mic size={18} />}
            className={cn(
              "transition-all duration-300",
              isListening && "shadow-[0_0_20px_rgba(239,68,68,0.4)] animate-pulse"
            )}
          >
            {isListening ? 'Detener' : 'Grabar Voz'}
          </Button>

          <Button 
            variant="ghost" 
            onClick={() => {
              if (confirm('¿Borrar todo el borrador?')) setContent('')
            }}
            leftIcon={<Eraser size={18} />}
          >
            Limpiar
          </Button>
        </div>

        <div className="flex gap-3">
          <Button 
            variant="secondary" 
            onClick={handleRefine}
            leftIcon={<Sparkles size={18} />}
            disabled={!content.trim() || isListening}
            isLoading={isRefining}
          >
            Refinar con IA
          </Button>
          
          <Button 
            onClick={() => setIsSavingMetadata(true)}
            rightIcon={<ArrowRight size={18} />}
            disabled={!content.trim()}
          >
            Guardar...
          </Button>
        </div>
      </div>
    </div>
  )
}
