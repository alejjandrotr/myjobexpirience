export interface SpeechToTextPort {
  start(): void
  stop(): void
  onResult(callback: (text: string, isFinal: boolean) => void): void
  onError(callback: (error: string) => void): void
  onStatusChange(callback: (status: 'idle' | 'listening' | 'error') => void): void
}
