export {}

declare global {
  interface Window {
    schols: {
      invoke: <T = unknown>(channel: string, payload?: unknown) => Promise<T>
      onFocusEvent: (callback: (eventType: 'blur' | 'focus') => void) => () => void
    }
  }
}
