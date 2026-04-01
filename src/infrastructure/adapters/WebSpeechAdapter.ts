import type { SpeechToTextPort } from '@/application/ports/SpeechToTextPort'

/**
 * WebSpeechAdapter — Infrastructure Adapter
 * 
 * Uses the browser-native Web Speech API (active in Chrome, Edge, Safari).
 * Decouples the UI from the recognition logic and cross-browser prefixes.
 */
export class WebSpeechAdapter implements SpeechToTextPort {
  private recognition: any
  private resultCallback: ((text: string, isFinal: boolean) => void) | null = null
  private errorCallback: ((error: string) => void) | null = null
  private statusCallback: ((status: 'idle' | 'listening' | 'error') => void) | null = null

  constructor() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    
    if (!SpeechRecognition) {
      console.warn('Web Speech API is not supported in this browser.')
      return
    }

    this.recognition = new SpeechRecognition()
    this.recognition.continuous = true
    this.recognition.interimResults = true
    this.recognition.lang = 'es-ES' // Defaulting to Spanish per project context

    this.recognition.onresult = (event: any) => {
      let interimTranscript = ''
      let finalTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript
        } else {
          interimTranscript += event.results[i][0].transcript
        }
      }

      if (this.resultCallback) {
        if (finalTranscript) this.resultCallback(finalTranscript, true)
        if (interimTranscript) this.resultCallback(interimTranscript, false)
      }
    }

    this.recognition.onerror = (event: any) => {
      if (this.errorCallback) this.errorCallback(event.error)
      if (this.statusCallback) this.statusCallback('error')
    }

    this.recognition.onstart = () => {
      if (this.statusCallback) this.statusCallback('listening')
    }

    this.recognition.onend = () => {
      if (this.statusCallback) this.statusCallback('idle')
    }
  }

  start(): void {
    if (this.recognition) {
      try {
        this.recognition.start()
      } catch (e) {
        console.error('Recognition already started or failed:', e)
      }
    }
  }

  stop(): void {
    if (this.recognition) {
      this.recognition.stop()
    }
  }

  onResult(callback: (text: string, isFinal: boolean) => void): void {
    this.resultCallback = callback
  }

  onError(callback: (error: string) => void): void {
    this.errorCallback = callback
  }

  onStatusChange(callback: (status: 'idle' | 'listening' | 'error') => void): void {
    this.statusCallback = callback
  }

  setLanguage(lang: string): void {
    if (this.recognition) {
      this.recognition.lang = lang
    }
  }
}
