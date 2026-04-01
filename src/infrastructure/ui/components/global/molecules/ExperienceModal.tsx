import { useState, useEffect } from 'react'
import { Button } from '@/infrastructure/ui/components/global/atoms/Button'
import { 
  X, 
  Save, 
  Briefcase, 
  BookOpen, 
  Code, 
  Lightbulb
} from 'lucide-react'
import { MarkdownEditor } from '@/infrastructure/ui/components/global/molecules/MarkdownEditor'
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
              <input 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-transparent border-none text-xl font-bold text-white outline-none w-full focus:ring-1 focus:ring-primary-500/30 rounded px-1"
                placeholder="Título de la experiencia..."
              />
              <p className="text-xs text-surface-400 uppercase tracking-widest font-bold">
                {experience.type} • {experience.projectName || 'Sin Proyecto'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={onClose}
              className="size-10 flex items-center justify-center rounded-xl text-surface-400 hover:bg-surface-800 hover:text-white transition-all"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden">
          <MarkdownEditor 
            value={content} 
            onChange={setContent} 
            className="h-full border-0 rounded-none bg-transparent"
            minHeight="100%"
          />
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
