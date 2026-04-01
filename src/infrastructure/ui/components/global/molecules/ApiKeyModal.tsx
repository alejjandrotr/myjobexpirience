import { useState, useEffect } from 'react'
import { Button } from '@/infrastructure/ui/components/global/atoms/Button'
import { Key, ShieldCheck, ExternalLink, X } from 'lucide-react'

interface ApiKeyModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (key: string) => void
}

/**
 * ApiKeyModal — Molecule
 * 
 * High-fidelity modal to capture the user's Gemini API key.
 * Stores in localStorage for persistence. Includes links to obtain a key.
 */
export function ApiKeyModal({ isOpen, onClose, onSave }: ApiKeyModalProps) {
  const [key, setKey] = useState('')
  const [isValidating, setIsValidating] = useState(false)

  // Load initial key from localStorage if exists
  useEffect(() => {
    const saved = localStorage.getItem('experience_hub_gemini_key')
    if (saved) setKey(saved)
  }, [isOpen])

  if (!isOpen) return null

  const handleSave = () => {
    setIsValidating(true)
    // Basic validation
    if (key.length < 20) {
      alert('La API Key parece ser demasiado corta.')
      setIsValidating(false)
      return
    }

    localStorage.setItem('experience_hub_gemini_key', key)
    onSave(key)
    setIsValidating(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-950/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-surface-900 border border-surface-800 shadow-2xl shadow-primary-900/40 p-8">
        
        {/* Glow Header */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 via-purple-500 to-primary-500" />
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-surface-400 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex size-14 items-center justify-center rounded-xl bg-primary-600/20 text-primary-400">
            <Key size={28} />
          </div>
          
          <h2 className="text-2xl font-bold text-white mb-2">Configuración de IA</h2>
          <p className="text-surface-100 mb-8 text-sm">
            Para refinar tus experiencias con Gemini 1.5, necesitamos tu propia API Key. 
            Esta se guardará <strong>exclusivamente</strong> en tu navegador.
          </p>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-surface-400 ml-1">
              Gemini API Key
            </label>
            <div className="relative">
              <input 
                type="password"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="Ingresa tu AI API Key..."
                className="w-full rounded-xl bg-surface-950 border border-surface-800 px-4 py-3 text-white placeholder:text-surface-600 focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-all"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Button 
              onClick={handleSave} 
              className="w-full font-bold"
              isLoading={isValidating}
              leftIcon={<ShieldCheck size={18} />}
            >
              Guardar Llave
            </Button>
            
            <a 
              href="https://aistudio.google.com/app/apikey" 
              target="_blank" 
              rel="noreferrer"
              className="group flex items-center justify-center gap-2 text-sm text-surface-400 hover:text-white transition-colors py-2"
            >
              <span>¿No tienes una llave? Consíguela gratis</span>
              <ExternalLink size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
