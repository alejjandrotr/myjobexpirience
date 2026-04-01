import { useState } from 'react'
import { 
  Eye, 
  Edit3, 
  Bold, 
  Italic, 
  Heading1, 
  List, 
  FileText
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { cn } from '@/infrastructure/ui/utils/cn'

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  minHeight?: string
}

/**
 * MarkdownEditor — Molecule
 * 
 * A reusable component that handles Markdown editing and previewing.
 * Includes a toolbar for common formatting.
 */
export function MarkdownEditor({ 
  value, 
  onChange, 
  placeholder = "Escribe aquí...", 
  className,
  minHeight = "300px"
}: MarkdownEditorProps) {
  const [mode, setMode] = useState<'PREVIEW' | 'EDIT'>('EDIT')
  const editorId = `md-editor-${Math.random().toString(36).substring(2, 9)}`

  const insertText = (before: string, after: string = '') => {
    const textarea = document.getElementById(editorId) as HTMLTextAreaElement
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const text = textarea.value
    const selected = text.substring(start, end)
    
    const newText = text.substring(0, start) + before + selected + after + text.substring(end)
    onChange(newText)
    
    // Reset focus and selection
    setTimeout(() => {
      textarea.focus()
      textarea.setSelectionRange(start + before.length, end + before.length)
    }, 0)
  }

  return (
    <div className={cn("flex flex-col overflow-hidden rounded-2xl border border-surface-800 bg-surface-900/50", className)}>
      
      {/* Editor Header / Toolbar */}
      <div className="flex items-center justify-between border-b border-surface-800 p-2 bg-surface-950/50">
        <div className="flex items-center gap-1">
          {mode === 'EDIT' ? (
            <>
              <ToolbarButton onClick={() => insertText('**', '**')} icon={<Bold size={16} />} title="Negrita" />
              <ToolbarButton onClick={() => insertText('_', '_')} icon={<Italic size={16} />} title="Itálica" />
              <div className="mx-1 h-4 w-px bg-surface-800" />
              <ToolbarButton onClick={() => insertText('# ', '')} icon={<Heading1 size={16} />} title="Título" />
              <ToolbarButton onClick={() => insertText('- ', '')} icon={<List size={16} />} title="Lista" />
            </>
          ) : (
            <div className="px-3 py-1.5 text-[10px] font-bold text-surface-500 uppercase tracking-widest">
              Modo Previsualización
            </div>
          )}
        </div>

        <div className="flex rounded-lg bg-surface-950 p-0.5 border border-surface-800">
          <button 
            type="button"
            onClick={() => setMode('PREVIEW')}
            className={cn(
              "flex items-center gap-2 px-3 py-1 rounded-md text-[10px] font-bold transition-all",
              mode === 'PREVIEW' ? "bg-primary-500 text-white shadow-lg" : "text-surface-400 hover:text-white"
            )}
          >
            <Eye size={12} /> Preview
          </button>
          <button 
            type="button"
            onClick={() => setMode('EDIT')}
            className={cn(
              "flex items-center gap-2 px-3 py-1 rounded-md text-[10px] font-bold transition-all",
              mode === 'EDIT' ? "bg-primary-500 text-white shadow-lg" : "text-surface-400 hover:text-white"
            )}
          >
            <Edit3 size={12} /> Editar
          </button>
        </div>
      </div>

      {/* Editor Body */}
      <div 
        className="overflow-y-auto p-4 bg-surface-950/20"
        style={{ minHeight }}
      >
        {mode === 'PREVIEW' ? (
          <div className="prose max-w-none">
            {value ? (
              <ReactMarkdown>{value}</ReactMarkdown>
            ) : (
              <div className="flex flex-col items-center justify-center p-12 text-center opacity-30">
                <FileText size={32} className="mb-2" />
                <p className="text-xs italic">Nada que mostrar en el preview.</p>
              </div>
            )}
          </div>
        ) : (
          <textarea
            id={editorId}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full h-full min-h-[inherit] bg-transparent text-surface-50 font-mono text-sm leading-relaxed outline-none resize-none placeholder:text-surface-600"
          />
        )}
      </div>
    </div>
  )
}

function ToolbarButton({ onClick, icon, title }: { onClick: () => void, icon: React.ReactNode, title: string }) {
  return (
    <button 
      type="button"
      onClick={onClick}
      title={title}
      className="size-8 flex items-center justify-center rounded hover:bg-surface-800 text-surface-400 hover:text-white transition-all underline-offset-1"
    >
      {icon}
    </button>
  )
}
