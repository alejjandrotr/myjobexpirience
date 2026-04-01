import { create } from 'zustand'
import { get, set, del } from 'idb-keyval'

interface WorkspaceState {
  directoryHandle: FileSystemDirectoryHandle | null
  isAuthorized: boolean
  isLoading: boolean
  
  // Actions
  setDirectoryHandle: (handle: FileSystemDirectoryHandle | null) => Promise<void>
  requestPermission: () => Promise<boolean>
  loadStoredHandle: () => Promise<void>
  reset: () => Promise<void>
}

const STORAGE_KEY = 'experience_hub_workspace_handle'

/**
 * useWorkspaceStore — Infrastructure Layer (State)
 * 
 * Manages the browser's FileSystemDirectoryHandle using idb-keyval 
 * for persistence across sessions.
 */
export const useWorkspaceStore = create<WorkspaceState>((setStore, getStore) => ({
  directoryHandle: null,
  isAuthorized: false,
  isLoading: true,

  setDirectoryHandle: async (handle) => {
    if (handle) {
      await set(STORAGE_KEY, handle)
      setStore({ directoryHandle: handle, isAuthorized: true, isLoading: false })
    } else {
      await del(STORAGE_KEY)
      setStore({ directoryHandle: null, isAuthorized: false, isLoading: false })
    }
  },

  requestPermission: async () => {
    const { directoryHandle } = getStore()
    if (!directoryHandle) return false

    // Verify permission (browser security requires a user gesture sometimes, 
    // but here we check the stored handle)
    const mode = 'readwrite'
    try {
      // Cast to any because these methods are missing in some TS environments
      if ((await (directoryHandle as any).queryPermission({ mode })) === 'granted') {
        setStore({ isAuthorized: true })
        return true
      }
      
      if ((await (directoryHandle as any).requestPermission({ mode })) === 'granted') {
        setStore({ isAuthorized: true })
        return true
      }
    } catch (error) {
      console.error('Failed to request FS permission:', error)
    }

    setStore({ isAuthorized: false })
    return false
  },

  loadStoredHandle: async () => {
    setStore({ isLoading: true })
    try {
      const handle = await get<FileSystemDirectoryHandle>(STORAGE_KEY)
      if (handle) {
        // We have a handle, but we need to check if we still have permission
        // (usually requires a re-click or a simple check)
        setStore({ directoryHandle: handle, isAuthorized: false, isLoading: false })
      } else {
        setStore({ directoryHandle: null, isAuthorized: false, isLoading: false })
      }
    } catch (error) {
      console.error('Failed to load workspace handle:', error)
      setStore({ isLoading: false })
    }
  },

  reset: async () => {
    await del(STORAGE_KEY)
    setStore({ directoryHandle: null, isAuthorized: false })
  }
}))
