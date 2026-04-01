import { useState, useEffect } from 'react'
import { Button } from '@/infrastructure/ui/components/global/atoms/Button'
import { 
  X, 
  Eye, 
  Edit3, 
  Save, 
  Bold, 
  Italic, 
  Heading1, 
  List, 
  FileText,
  Briefcase,
  BookOpen,
  Code,
  Lightbulb
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { cn } from '@/infrastructure/ui/utils/cn'
import type { Experience, ExperienceType } from '@/domain/entities/Experience'

interface ExperienceModalProps {
  isOpen: boolean
  onClose: () => void
  experience: Experience | null
  onSave: (updatedExperience: Experience) => Promise<void>
}

const TYPE_ICONS: Record<ExperienceType, any> = {
  anecdote: Briefcase,
  learning: BookOpen,
  snippet: Code,
  idea: Lightbulb
}

/**
 * ExperienceModal — Molecule
 * 
 * A high-fidelity modal to preview and edit any professional experience.
 * Supports Markdown rendering and title editing.
 */
export function ExperienceModal({ isOpen, onClose, experience, onSave }: ExperienceModalProps) {
  const [content, setContent] = useState('')
  const [title, setTitle] = useState('')
  const [mode, setMode] = useState<'PREVIEW' | 'EDIT'>('PREVIEW')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (experience) {
      setContent(experience.content)
      setTitle(experience.title)
    }
  }, [experience, isOpen])

  if (!isOpen || !experience) return null

  const Icon = TYPE_ICONS[experience.type]

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await onSave({
        ...experience,
        title,
        content,
        updatedAt: new Date()
      })
      setIsSaving(false)
      onClose()
    } catch (error) {
      console.error('Failed to save experience:', error)
      setIsSaving(false)
      alert('Error al guardar los cambios.')
    }
  }

  const insertText = (before: string, after: string = '') => {
    const textarea = document.getElementById('exp-editor') as HTMLTextAreaElement
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const text = textarea.value
    const selected = text.substring(start, end)
    
    const newText = text.substring(0, start) + before + selected + after + text.substring(end)
    setContent(newText)
    
    // Reset focus and selection
    setTimeout(() => {
      textarea.focus()
      textarea.setSelectionRange(start + before.length, end + before.length)
    }, 0)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-950/90 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="relative w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden rounded-3xl bg-surface-900 border border-surface-800 shadow-2xl shadow-primary-900/40">
        
        {/* Glow Header */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 via-purple-500 to-primary-500" />
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-surface-800 p-6 bg-surface-900/50">
          <div className="flex items-center gap-3 flex-1">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary-600/20 text-primary-400">
              <Icon size={20} />
            </div>
            <div className="flex-1">
              {mode === 'EDIT' ? (
                <input 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-transparent border-none text-xl font-bold text-white outline-none w-full focus:ring-1 focus:ring-primary-500/30 rounded px-1"
                  placeholder="Título de la experiencia..."
                />
              ) : (
                <h2 className="text-xl font-bold text-white">{title}</h2>
              )}
              <p className="text-xs text-surface-400 uppercase tracking-widest font-bold">
                {experience.type} • {experience.projectName || 'Sin Proyecto'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex rounded-lg bg-surface-950 p-1 border border-surface-800">
              <button 
                onClick={() => setMode('PREVIEW')}
                className={cn(
                  "flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-bold transition-all",
                  mode === 'PREVIEW' ? "bg-primary-500 text-white shadow-lg shadow-primary-500/20" : "text-surface-400 hover:text-white"
                )}
              >
                <Eye size={14} /> Preview
              </button>
              <button 
                onClick={() => setMode('EDIT')}
                className={cn(
                  "flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-bold transition-all",
                  mode === 'EDIT' ? "bg-primary-500 text-white shadow-lg shadow-primary-500/20" : "text-surface-400 hover:text-white"
                )}
              >
                <Edit3 size={14} /> Editar
              </button>
            </div>
            
            <button 
              onClick={onClose}
              className="size-10 flex items-center justify-center rounded-xl text-surface-400 hover:bg-surface-800 hover:text-white transition-all"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Editor Toolbar (Only in Edit mode) */}
        {mode === 'EDIT' && (
          <div className="flex items-center gap-1 border-b border-surface-800 p-2 bg-surface-950/50">
            <ToolbarButton onClick={() => insertText('**', '**')} icon={<Bold size={16} />} title="Negrita" />
            <ToolbarButton onClick={() => insertText('_', '_')} icon={<Italic size={16} />} title="Itálica" />
            <ToolbarButton onClick={() => insertText('# ', '')} icon={<Heading1 size={16} />} title="Título" />
            <ToolbarButton onClick={() => insertText('- ', '')} icon={<List size={16} />} title="Lista" />
          </div>
        )}

        {/* Body content */}
        <div className="flex-1 overflow-y-auto p-8 bg-surface-950/30">
          {mode === 'PREVIEW' ? (
            <div className="prose max-w-none">
              {content ? (
                <ReactMarkdown>{content}</ReactMarkdown>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-center opacity-40">
                  <FileText size={48} className="mb-4" />
                  <p className="italic">Sin contenido.</p>
                </div>
              )}
            </div>
          ) : (
            <textarea
              id="exp-editor"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Escribe el contenido aquí..."
              className="w-full h-full min-h-[300px] bg-transparent text-surface-50 font-mono text-sm leading-relaxed outline-none resize-none placeholder:text-surface-600"
            />
          )}
        </div>

        {/* Footer actions */}
        <div className="border-t border-surface-800 p-6 bg-surface-900/50 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button 
            onClick={handleSave} 
            isLoading={isSaving}
            leftIcon={<Save size={18} />}
          >
            Guardar Cambios
          </Button>
        </div>
      </div>
    </div>
  )
}

function ToolbarButton({ onClick, icon, title }: { onClick: () => void, icon: React.ReactNode, title: string }) {
  return (
    <button 
      onClick={onClick}
      title={title}
      className="size-8 flex items-center justify-center rounded hover:bg-surface-800 text-surface-400 hover:text-white transition-all"
    >
      {icon}
    </button>
  )
}
