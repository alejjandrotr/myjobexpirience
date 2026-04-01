import { useState, useCallback, useRef, useEffect } from 'react'
import { WebSpeechAdapter } from '@/infrastructure/adapters/WebSpeechAdapter'

/**
 * useSpeechToText — Infrastructure Hook
 * 
 * Manages the WebSpeechAdapter lifecycle and state for declarative 
 * React components. Returns transcripts and status.
 */
export function useSpeechToText() {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [interimTranscript, setInterimTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)
  
  const adapterRef = useRef<WebSpeechAdapter | null>(null)

  useEffect(() => {
    const adapter = new WebSpeechAdapter()
    adapterRef.current = adapter

    adapter.onResult((text, isFinal) => {
      if (isFinal) {
        setTranscript(prev => prev + ' ' + text)
        setInterimTranscript('')
      } else {
        setInterimTranscript(text)
      }
    })

    adapter.onStatusChange((status) => {
      setIsListening(status === 'listening')
      if (status === 'error') setIsListening(false)
    })

    adapter.onError((err) => {
      setError(err)
      setIsListening(false)
    })

    return () => {
      adapter.stop()
    }
  }, [])

  const startListening = useCallback(() => {
    setError(null)
    adapterRef.current?.start()
  }, [])

  const stopListening = useCallback(() => {
    adapterRef.current?.stop()
  }, [])

  const clearTranscript = useCallback(() => {
    setTranscript('')
    setInterimTranscript('')
  }, [])

  return {
    isListening,
    transcript,
    interimTranscript,
    error,
    startListening,
    stopListening,
    clearTranscript
  }
}
