import { useState } from 'react'
import { Button } from '@/infrastructure/ui/components/global/atoms/Button'
import { Badge } from '@/infrastructure/ui/components/global/atoms/Badge'
import { 
  Briefcase, 
  BookOpen, 
  Code, 
  Lightbulb, 
  Tag as TagIcon,
  X 
} from 'lucide-react'
import type { ExperienceType } from '@/domain/entities/Experience'
import { cn } from '@/infrastructure/ui/utils/cn'

interface SaveExperienceFormProps {
  onSave: (metadata: { type: ExperienceType, projectName?: string, tags: string[] }) => void
  onCancel: () => void
}

const TYPES: { value: ExperienceType, label: string, icon: any }[] = [
  { value: 'anecdote', label: 'Anécdota', icon: Briefcase },
  { value: 'learning', label: 'Aprendizaje', icon: BookOpen },
  { value: 'snippet', label: 'Snippet', icon: Code },
  { value: 'idea', label: 'Idea', icon: Lightbulb }
]

/**
 * SaveExperienceForm — Molecule
 * 
 * Captures final metadata (type, project, tags) before 
 * persisting the experience to the file system.
 */
export function SaveExperienceForm({ onSave, onCancel }: SaveExperienceFormProps) {
  const [type, setType] = useState<ExperienceType>('anecdote')
  const [projectName, setProjectName] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>([])

  const handleAddTag = () => {
    const t = tagInput.trim().toLowerCase()
    if (t && !tags.includes(t)) {
      setTags([...tags, t])
      setTagInput('')
    }
  }

  const handleRemoveTag = (t: string) => {
    setTags(tags.filter(tag => tag !== t))
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-top-4 duration-300">
      <div className="flex items-center justify-between border-b border-surface-800 pb-4">
        <h3 className="text-xl font-bold text-white">Últimos Detalles</h3>
        <Button variant="ghost" size="sm" onClick={onCancel} className="p-1 size-8">
          <X size={18} />
        </Button>
      </div>

      <div className="space-y-6">
        {/* Type Selection */}
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-widest text-surface-400">Tipo de Experiencia</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {TYPES.map(t => (
              <button
                key={t.value}
                onClick={() => setType(t.value)}
                className={cn(
                  "flex flex-col items-center gap-2 p-3 rounded-xl border transition-all text-sm font-medium",
                  type === t.value 
                    ? "bg-primary-500/10 text-primary-400 border-primary-500/40" 
                    : "bg-surface-900 text-surface-400 border-surface-800 hover:border-surface-700"
                )}
              >
                <t.icon size={18} />
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Project Name */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-surface-400">Nombre del Proyecto (Opcional)</label>
          <input 
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="Ej: Experience-Hub, Migración AWS..."
            className="w-full rounded-xl bg-surface-950 border border-surface-800 px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500/40 transition-all"
          />
        </div>

        {/* Tags */}
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-widest text-surface-400">Etiquetas (Enter para añadir)</label>
          <div className="flex gap-2">
            <input 
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
              placeholder="Tag..."
              className="flex-1 rounded-xl bg-surface-950 border border-surface-800 px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500/40 transition-all"
            />
            <Button variant="secondary" onClick={handleAddTag} className="px-4">
              <TagIcon size={18} />
            </Button>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {tags.map(t => (
              <Badge key={t} className="px-3 py-1 group bg-primary-500/5 text-primary-400">
                #{t}
                <button onClick={() => handleRemoveTag(t)} className="ml-2 opacity-30 group-hover:opacity-100 transition-opacity">
                  <X size={10} />
                </button>
              </Badge>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-surface-800">
        <Button variant="ghost" onClick={onCancel}>Cancelar</Button>
        <Button onClick={() => onSave({ type, projectName, tags })}>Confirmar y Guardar</Button>
      </div>
    </div>
  )
}
