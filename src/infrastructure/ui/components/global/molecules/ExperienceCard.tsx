import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale/es'
import { 
  Briefcase, 
  BookOpen, 
  Code, 
  Lightbulb, 
  Trash2, 
  ExternalLink, 
  Calendar,
  CheckCircle2,
  Circle
} from 'lucide-react'
import { Button } from '@/infrastructure/ui/components/global/atoms/Button'
import { Badge } from '@/infrastructure/ui/components/global/atoms/Badge'
import { useContextStore } from '@/infrastructure/stores/useContextStore'
import type { Experience, ExperienceType } from '@/domain/entities/Experience'
import { cn } from '@/infrastructure/ui/utils/cn'

interface ExperienceCardProps {
  experience: Experience
  onDelete?: (id: string) => void
  onView?: (experience: Experience) => void
}

const TYPE_CONFIG: Record<ExperienceType, { icon: any, color: string, label: string }> = {
  anecdote: { icon: Briefcase, color: 'text-blue-400 bg-blue-400/10 border-blue-400/20', label: 'Anécdota' },
  learning: { icon: BookOpen, color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20', label: 'Aprendizaje' },
  snippet: { icon: Code, color: 'text-purple-400 bg-purple-400/10 border-purple-400/20', label: 'Snippet' },
  idea: { icon: Lightbulb, color: 'text-amber-400 bg-amber-400/10 border-amber-400/20', label: 'Idea' }
}

/**
 * ExperienceCard — Molecule
 */
export function ExperienceCard({ experience, onDelete, onView }: ExperienceCardProps) {
  const { selectedIds, toggleSelect } = useContextStore()
  const isSelected = selectedIds.includes(experience.id)
  
  const config = TYPE_CONFIG[experience.type]
  const Icon = config.icon

  return (
    <div className={cn(
      "group relative flex flex-col gap-4 rounded-2xl border transition-all hover:bg-surface-800/40 hover:shadow-xl hover:shadow-primary-900/5 backdrop-blur-sm",
      isSelected 
        ? "border-primary-500/50 bg-primary-500/5 ring-1 ring-primary-500/20 shadow-[0_0_30px_-5px_rgba(139,92,246,0.1)]" 
        : "border-surface-800 bg-surface-900/40 hover:border-surface-700"
    )}>
      
      {/* Context Selection Toggle */}
      <button 
        onClick={() => toggleSelect(experience)}
        className={cn(
          "absolute -top-2 -right-2 z-10 size-7 rounded-full border bg-surface-950 flex items-center justify-center transition-all",
          isSelected 
            ? "border-primary-500 text-primary-400 scale-110 shadow-[0_0_15px_rgba(139,92,246,0.4)]" 
            : "border-surface-700 text-surface-600 opacity-0 group-hover:opacity-100 hover:text-white"
        )}
      >
        {isSelected ? <CheckCircle2 size={18} /> : <Circle size={18} />}
      </button>

      <div className="p-5 flex flex-col gap-4">
        {/* Header: Icon & Metadata */}
        <div className="flex items-start justify-between">
          <div className={cn("flex size-10 items-center justify-center rounded-xl border", config.color)}>
            <Icon size={20} />
          </div>
          <div className="flex flex-col items-end gap-1">
            <Badge variant="ghost" className="text-[10px] uppercase font-bold tracking-tighter opacity-70">
              {experience.projectName || 'Sin Proyecto'}
            </Badge>
            <span className="flex items-center gap-1 text-[10px] text-surface-400">
              <Calendar size={10} />
              {formatDistanceToNow(experience.updatedAt, { addSuffix: true, locale: es })}
            </span>
          </div>
        </div>

        {/* Body: Title & Content Preview */}
        <div className="flex flex-col gap-2">
          <h3 className="font-bold text-white line-clamp-1 group-hover:text-primary-400 transition-colors">
            {experience.title}
          </h3>
          <p className="text-xs text-surface-300 line-clamp-3 leading-relaxed">
            {experience.content}
          </p>
        </div>

        {/* Footer: Tags & Actions */}
        <div className="mt-2 flex items-center justify-between border-t border-surface-800 pt-4">
          <div className="flex flex-wrap gap-1">
            {experience.tags.slice(0, 2).map(tag => (
              <Badge key={tag} className="px-1.5 py-0 text-[9px] bg-surface-800/50 text-surface-400 border-none uppercase font-semibold">
                #{tag}
              </Badge>
            ))}
            {experience.tags.length > 2 && (
               <span className="text-[9px] text-surface-500 font-bold ml-1">+{experience.tags.length - 2}</span>
            )}
          </div>

          <div className="flex gap-1 opacity-20 group-hover:opacity-100 transition-opacity">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={(e) => {
                e.stopPropagation()
                onDelete?.(experience.id)
              }}
              className="size-8 p-0 text-surface-400 hover:bg-red-500/10 hover:text-red-400"
            >
              <Trash2 size={14} />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={(e) => {
                e.stopPropagation()
                onView?.(experience)
              }}
              className="size-8 p-0 text-surface-400 hover:bg-primary-500/10 hover:text-primary-400"
            >
              <ExternalLink size={14} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
