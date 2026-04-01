import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { Button } from '@/infrastructure/ui/components/global/atoms/Button'
import { Badge } from '@/infrastructure/ui/components/global/atoms/Badge'
import { useJobMatcher } from '@/infrastructure/hooks/useJobMatcher'
import { useContextStore } from '@/infrastructure/stores/useContextStore'
import { 
  X, 
  BrainCircuit, 
  Target, 
  Zap, 
  Copy, 
  ChevronRight,
  FileText
} from 'lucide-react'

interface JobDescriptionMatcherProps {
  isOpen: boolean
  onClose: () => void
}

/**
 * JobDescriptionMatcher — Molecule
 * 
 * Provides a dedicated space to paste a Job Description and 
 * perform an AI-driven gap analysis against selected context.
 */
export function JobDescriptionMatcher({ isOpen, onClose }: JobDescriptionMatcherProps) {
  const [jd, setJd] = useState('')
  const { selectedExperiences } = useContextStore()
  const { match, isMatching, result, reset } = useJobMatcher()

  if (!isOpen) return null

  const handleCopyResult = () => {
    if (result) {
      navigator.clipboard.writeText(result)
      alert('Reporte copiado al portapapeles.')
    }
  }

  const handleRunMatch = () => {
    if (jd.trim()) {
      match(jd)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-300">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-surface-950/80 backdrop-blur-xl" 
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative flex h-full max-h-[900px] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-surface-800 bg-surface-900/40 shadow-2xl shadow-primary-900/20 backdrop-blur-2xl">
        
        {/* Header */}
        <header className="flex items-center justify-between border-b border-surface-800 p-6">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary-600/20 text-primary-400">
              <BrainCircuit size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">AI Job Matcher</h2>
              <p className="text-xs text-surface-400">Analizando {selectedExperiences.length} experiencias profesionales</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="flex size-10 items-center justify-center rounded-full text-surface-400 hover:bg-surface-800 hover:text-white transition-all"
          >
            <X size={24} />
          </button>
        </header>

        {/* Content Area */}
        <div className="flex flex-1 overflow-hidden">
          
          {/* Left Panel: Input */}
          <div className="flex w-full flex-col border-r border-surface-800 bg-surface-950/30 p-6 md:w-1/2 overflow-y-auto">
            <div className="flex flex-col h-full gap-6">
              <div className="space-y-3 flex-1 flex flex-col">
                <label className="text-xs font-bold uppercase tracking-widest text-surface-500 flex items-center gap-2">
                  <FileText size={14} />
                  Pega la Job Description aquí
                </label>
                <textarea
                  value={jd}
                  onChange={(e) => setJd(e.target.value)}
                  placeholder="Software Engineer at Google... Requisitos: React, TypeScript, Hexagonal Architecture..."
                  className="w-full flex-1 rounded-2xl bg-surface-900/50 border border-surface-800 p-6 text-sm text-surface-100 placeholder:text-surface-600 focus:outline-none focus:ring-2 focus:ring-primary-500/40 transition-all resize-none leading-relaxed"
                />
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl border border-primary-500/10 bg-primary-500/5 p-4">
                  <p className="text-xs text-primary-400 font-medium mb-3">Contexto Seleccionado:</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedExperiences.map(exp => (
                      <Badge key={exp.id} variant="outline" className="text-[9px] py-1">
                        {exp.title.slice(0, 20)}...
                      </Badge>
                    ))}
                  </div>
                </div>

                <Button 
                   size="lg" 
                   className="w-full h-14 text-md shadow-lg shadow-primary-900/20"
                   onClick={handleRunMatch}
                   disabled={isMatching || !jd.trim()}
                   isLoading={isMatching}
                   leftIcon={<Target size={20} />}
                >
                  Analizar Alineación
                </Button>
              </div>
            </div>
          </div>

          {/* Right Panel: Result or Empty State */}
          <div className="hidden w-1/2 flex-col bg-surface-900/20 md:flex">
             {result ? (
               <div className="flex h-full flex-col p-8 overflow-y-auto custom-scrollbar">
                 <div className="flex items-center justify-between mb-8">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                       <Zap size={20} className="text-amber-400" />
                       Reporte de Match
                    </h3>
                    <Button variant="ghost" size="sm" leftIcon={<Copy size={16} />} onClick={handleCopyResult}>
                      Copiar Reporte
                    </Button>
                 </div>
                 
                 <div className="prose prose-invert prose-sm max-w-none prose-headings:text-primary-400 prose-strong:text-white prose-table:border prose-table:border-surface-800 prose-th:bg-surface-800 prose-td:bg-surface-900/50">
                    <ReactMarkdown>{result}</ReactMarkdown>
                 </div>
               </div>
             ) : (
               <div className="flex flex-col items-center justify-center h-full p-12 text-center">
                 <div className="mb-6 opacity-20">
                    <BrainCircuit size={80} className="text-surface-400" />
                 </div>
                 {isMatching ? (
                    <div className="space-y-4 animate-pulse">
                      <p className="text-primary-400 font-bold text-lg">Gemini está pensando...</p>
                      <p className="text-xs text-surface-500 max-w-xs leading-relaxed">
                        Evaluando tus anécdotas STAR contra los requisitos de la vacante. Esto toma unos segundos.
                      </p>
                    </div>
                 ) : (
                   <div className="space-y-4">
                      <p className="text-surface-400 font-medium">Esperando análisis...</p>
                      <p className="text-xs text-surface-600 max-w-xs leading-relaxed">
                        Pega una oferta de trabajo a la izquierda y pulsa "Analizar Alineación" para ver la magia de la IA.
                      </p>
                   </div>
                 )}
               </div>
             )}
          </div>
        </div>

        {/* Floating Result (Mobile ONLY) */}
        {result && (
          <div className="md:hidden absolute inset-0 z-50 bg-surface-950 p-6 flex flex-col overflow-y-auto">
             <header className="flex justify-between items-center mb-6">
                <Button variant="ghost" onClick={reset} leftIcon={<ChevronRight className="rotate-180" size={18} />}>Volver</Button>
                <Button size="sm" onClick={handleCopyResult}>Copiar</Button>
             </header>
             <div className="prose prose-invert prose-sm">
                <ReactMarkdown>{result}</ReactMarkdown>
             </div>
          </div>
        )}
      </div>
    </div>
  )
}
