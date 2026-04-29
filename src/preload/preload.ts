import { contextBridge, ipcRenderer } from 'electron'
import { IPC_CHANNELS } from '../shared/ipc'

const allChannels = new Set(
  Object.values(IPC_CHANNELS).flatMap((group) => Object.values(group as Record<string, string>))
)

contextBridge.exposeInMainWorld('schols', {
  invoke: (channel: string, payload?: unknown) => {
    if (!allChannels.has(channel)) {
      return Promise.reject(new Error(`Blocked unknown IPC channel: ${channel}`))
    }
    return ipcRenderer.invoke(channel, payload)
  },
  onFocusEvent: (callback: (eventType: 'blur' | 'focus') => void) => {
    const handler = (_event: Electron.IpcRendererEvent, eventType: 'blur' | 'focus') => callback(eventType)
    ipcRenderer.on('focus-event', handler)
    return () => ipcRenderer.off('focus-event', handler)
  }
})
