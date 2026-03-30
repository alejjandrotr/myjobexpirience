import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

/**
 * Composition Root — Dependency Injection
 *
 * This is the ONLY place where concrete adapters are wired to the application.
 * Following the Hexagonal Architecture principle: adapters depend on ports,
 * never the other way around.
 *
 * To swap from InMemory → LocalFileSystem, change the import below.
 */

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
