import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  onData: (callback: (data: string) => void) => {
    ipcRenderer.on('pty:data', (_, data) => callback(data))
  },
  sendInput: (data: string) => {
    ipcRenderer.send('pty:input', data)
  },
  resize: (cols: number, rows: number) => {
    ipcRenderer.send('pty:resize', { cols, rows })
  }
})
