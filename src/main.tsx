import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { useWorkspaceStore } from '@/infrastructure/stores/useWorkspaceStore'

/**
 * Composition Root — Dependency Injection
 * 
 * This is the ONLY place where concrete adapters are wired to the application.
 * Following the Hexagonal Architecture principle: adapters depend on ports,
 * never the other way around.
 */
function Root() {
  const loadStoredHandle = useWorkspaceStore(s => s.loadStoredHandle)

  useEffect(() => {
    loadStoredHandle()
  }, [loadStoredHandle])

  return (
    <StrictMode>
      <App />
    </StrictMode>
  )
}

createRoot(document.getElementById('root')!).render(<Root />)
