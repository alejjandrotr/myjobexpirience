import { useState, useMemo } from 'react'
import { useWorkspaceStore } from '@/infrastructure/stores/useWorkspaceStore'
import { useAIProcessor } from '@/infrastructure/hooks/useAIProcessor'
import { useExperiences } from '@/infrastructure/hooks/useExperiences'
import { useContextStore } from '@/infrastructure/stores/useContextStore'
import { Button } from '@/infrastructure/ui/components/global/atoms/Button'
import { ExperienceCaptureBuffer } from '@/infrastructure/ui/components/global/molecules/ExperienceCaptureBuffer'
import { ExperienceCard } from '@/infrastructure/ui/components/global/molecules/ExperienceCard'
import { ApiKeyModal } from '@/infrastructure/ui/components/global/molecules/ApiKeyModal'
import { JobDescriptionMatcher } from '@/infrastructure/ui/components/global/molecules/JobDescriptionMatcher'
import { ExperienceModal } from '@/infrastructure/ui/components/global/molecules/ExperienceModal'
import { 
  FolderOpen, 
  LayoutDashboard, 
  Database, 
  Shield, 
  RefreshCw, 
  Filter, 
  Search, 
  ArrowRight,
  BrainCircuit,
  X
} from 'lucide-react'
import type { Experience, ExperienceType } from '@/domain/entities/Experience'
import { cn } from '@/infrastructure/ui/utils/cn'

function App() {
  const { directoryHandle, isAuthorized, isLoading: isStoreLoading, setDirectoryHandle, requestPermission } = useWorkspaceStore()
  const { experiences, isLoading: isExpLoading, refresh, deleteExperience } = useExperiences()
  const { selectedIds, clearContext } = useContextStore()
  const { refine, iterate, isProcessing: isAIProcessing } = useAIProcessor()
  
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false)
  const [isMatcherOpen, setIsMatcherOpen] = useState(false)
  const [editingExperience, setEditingExperience] = useState<Experience | null>(null)
  const [filterType, setFilterType] = useState<ExperienceType | 'all'>('all')

  const filteredExperiences = useMemo(() => {
    if (filterType === 'all') return experiences
    return experiences.filter(e => e.type === filterType)
  }, [experiences, filterType])

  const handleSelectWorkspace = async () => {
    try {
      const handle = await (window as any).showDirectoryPicker({
        mode: 'readwrite'
      })
      await setDirectoryHandle(handle)
    } catch (error) {
      console.error('Workspace selection cancelled or failed:', error)
    }
  }

  const handleSave = async (content: string, metadata: { type: ExperienceType, projectName?: string, tags: string[] }) => {
    if (!directoryHandle) return
    try {
      const { LocalFileSystemAdapter } = await import('@/infrastructure/adapters/LocalFileSystemAdapter')
      const adapter = new LocalFileSystemAdapter(directoryHandle)
      
      const experience = {
        id: crypto.randomUUID(),
        type: metadata.type,
        title: content.slice(0, 40).trim() + (content.length > 40 ? '...' : ''),
        content,
        projectName: metadata.projectName,
        tags: metadata.tags,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      
      await adapter.save(experience)
      await refresh()
      alert('¡Experiencia guardada!')
    } catch (error) {
      console.error('Save failed:', error)
      alert('Error al guardar.')
    }
  }

  const handleRefine = async (content: string) => {
    const apiKey = localStorage.getItem('experience_hub_gemini_key')
    if (!apiKey) {
      setIsApiKeyModalOpen(true)
      return null
    }
    return await refine(content) || null
  }

  const handleIterate = async (currentText: string, suggestions: any[]) => {
    return await iterate(currentText, suggestions) || null
  }

  if (isStoreLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-surface-950">
        <div className="size-8 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
      </div>
    )
  }

  // Initial State: No workspace selected
  if (!directoryHandle) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center p-6 text-center">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_center,_var(--color-primary-900)_0%,_transparent_70%)] opacity-20" />
        <div className="mb-8 flex size-20 items-center justify-center rounded-2xl bg-primary-600/20 text-primary-400 shadow-[0_0_40px_-10px_rgba(139,92,246,0.5)]">
          <Database size={40} />
        </div>
        <h1 className="mb-4 text-5xl font-bold tracking-tight text-white lg:text-6xl">
          Bienvenido a <span className="text-primary-400">Experience-Hub</span>
        </h1>
        <p className="mb-12 max-w-xl text-lg text-surface-100 leading-relaxed">
          Tu repositorio profesional bajo tu propio control. Selecciona una carpeta local para empezar el viaje.
        </p>
        <Button size="lg" onClick={handleSelectWorkspace} leftIcon={<FolderOpen size={20} />}>
          Seleccionar Workspace
        </Button>
      </main>
    )
  }

  // Unauthorized State
  if (!isAuthorized) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center p-6 text-center">
        <Shield size={48} className="mx-auto mb-6 text-primary-400" />
        <h2 className="mb-4 text-3xl font-bold text-white">Reactivar Acceso</h2>
        <p className="mb-8 text-surface-400">Para trabajar en <strong>{directoryHandle.name}</strong>, necesitamos permisos.</p>
        <div className="flex gap-4">
          <Button variant="secondary" onClick={() => useWorkspaceStore.getState().reset()}>Cambiar</Button>
          <Button onClick={requestPermission}>Conceder</Button>
        </div>
      </main>
    )
  }

  return (
    <>
      <main className="flex min-h-dvh flex-col pb-32">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-surface-800 bg-surface-950/80 p-6 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary-500/10 text-primary-400">
                <LayoutDashboard size={20} />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">Dashboard</h1>
                <p className="text-xs text-surface-400">Workspace: <span className="text-primary-400">{directoryHandle.name}</span></p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setIsApiKeyModalOpen(true)}>IA Config</Button>
              <Button variant="ghost" size="sm" onClick={() => useWorkspaceStore.getState().reset()}>Cerrar</Button>
            </div>
          </div>
        </header>

        <div className="mx-auto w-full max-w-7xl flex-1 p-6 space-y-12">
          {/* Capture Section */}
          <section className="rounded-3xl border border-surface-800 bg-surface-900/20 p-8 shadow-inner">
            <ExperienceCaptureBuffer 
              onSave={handleSave} 
              onRefine={handleRefine}
              onIterate={handleIterate}
              isRefining={isAIProcessing}
              isIterating={isAIProcessing}
            />
          </section>

          {/* List Section */}
          <section className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Filter size={18} className="text-primary-400" />
                <h2 className="text-xl font-bold text-white">Tu Conocimiento</h2>
                <span className="inline-flex items-center rounded-md bg-surface-800 px-2 py-0.5 text-[10px] font-bold text-surface-400 border border-surface-700 ml-2">
                  {filteredExperiences.length}
                </span>
              </div>
              
              <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
                <FilterButton active={filterType === 'all'} onClick={() => setFilterType('all')}>Todo</FilterButton>
                <FilterButton active={filterType === 'anecdote'} onClick={() => setFilterType('anecdote')}>Anécdotas</FilterButton>
                <FilterButton active={filterType === 'learning'} onClick={() => setFilterType('learning')}>Aprendizajes</FilterButton>
                <FilterButton active={filterType === 'snippet'} onClick={() => setFilterType('snippet')}>Snippets</FilterButton>
                <div className="h-4 w-px bg-surface-800 mx-2" />
                <Button variant="ghost" size="sm" onClick={refresh} isLoading={isExpLoading} className="size-9 p-0">
                  <RefreshCw size={16} />
                </Button>
              </div>
            </div>

            {filteredExperiences.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredExperiences.map(exp => (
                  <ExperienceCard 
                    key={exp.id} 
                    experience={exp} 
                    onDelete={deleteExperience}
                    onView={(e) => setEditingExperience(e)}
                  />
                ))}
              </div>
            ) : (
              <div className="flex h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-surface-800 bg-surface-900/10 p-12 text-center">
                <Search size={40} className="mb-4 text-surface-600" />
                <p className="text-surface-400 italic">No se encontraron experiencias{filterType !== 'all' ? ' de este tipo' : ''}.</p>
                <p className="text-sm text-surface-500 mt-2">Prueba capturar tu primera idea arriba o cambiar el filtro.</p>
              </div>
            )}
          </section>
        </div>

        {/* Manual RAG context bar */}
        {selectedIds.length > 0 && (
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-8 duration-500">
            <div className="flex items-center gap-6 px-6 py-4 rounded-2xl bg-surface-950 border border-primary-500/40 shadow-[0_0_50px_-10px_rgba(139,92,246,0.3)] backdrop-blur-xl">
              <div className="flex items-center gap-3 border-r border-surface-800 pr-6">
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary-500/20 text-primary-400">
                  <BrainCircuit size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{selectedIds.length} ítems seleccionados</p>
                  <p className="text-[10px] text-surface-400 uppercase tracking-widest font-bold">Contexto para Matcher</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <button 
                  onClick={clearContext}
                  className="text-xs font-bold text-surface-400 hover:text-white transition-colors flex items-center gap-1"
                >
                  <X size={14} /> Limpiar
                </button>
                <Button 
                  size="sm" 
                  rightIcon={<ArrowRight size={16} />}
                  onClick={() => setIsMatcherOpen(true)}
                >
                  Evaluar Match (JD)
                </Button>
              </div>
            </div>
          </div>
        )}

        <footer className="mt-auto border-t border-surface-800 p-8 text-center bg-surface-950">
           <p className="text-xs text-surface-500 max-w-md mx-auto leading-relaxed">
             Todos tus datos están guardados en formato Markdown dentro de tu disco local. 
             Experience-Hub es un proyecto impulsado por la soberanía de datos.
           </p>
        </footer>
      </main>

      <ApiKeyModal 
        isOpen={isApiKeyModalOpen} 
        onClose={() => setIsApiKeyModalOpen(false)}
        onSave={() => alert('API Key configurada correctamente.')}
      />

      <JobDescriptionMatcher 
        isOpen={isMatcherOpen}
        onClose={() => setIsMatcherOpen(false)}
      />

      <ExperienceModal 
        isOpen={!!editingExperience}
        onClose={() => setEditingExperience(null)}
        experience={editingExperience}
        onSave={async (updatedExp) => {
          if (!directoryHandle) return
          const { LocalFileSystemAdapter } = await import('@/infrastructure/adapters/LocalFileSystemAdapter')
          const adapter = new LocalFileSystemAdapter(directoryHandle)
          await adapter.update(updatedExp)
          await refresh()
          alert('¡Cambios guardados!')
        }}
      />
    </>
  )
}

function FilterButton({ children, active, onClick }: { children: React.ReactNode, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-semibold border transition-all",
        active 
          ? "bg-primary-500/10 text-primary-400 border-primary-500/40 shadow-[0_0_15px_rgba(139,92,246,0.15)]" 
          : "bg-surface-900 text-surface-400 border-surface-800 hover:border-surface-700 hover:text-white"
      )}
    >
      {children}
    </button>
  )
}

export default App
