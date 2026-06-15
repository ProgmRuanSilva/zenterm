import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  onData: (callback: (data: string) => void) => {
    const handler = (_: any, data: string) => callback(data)
    ipcRenderer.on('pty:data', handler)
    return () => ipcRenderer.removeListener('pty:data', handler)
  },
  sendInput: (data: string) => {
    ipcRenderer.send('pty:input', data)
  },
  resize: (cols: number, rows: number) => {
    ipcRenderer.send('pty:resize', { cols, rows })
  }
})
