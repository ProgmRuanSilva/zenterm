import { app, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import * as pty from 'node-pty'
import os from 'os'

let mainWindow: BrowserWindow | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 600,
    frame: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true
    }
  })

  if (!app.isPackaged && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })

  // Initialize PTY
  const shell = os.platform() === 'win32' ? 'powershell.exe' : process.env.SHELL || 'bash'
  
  const ptyProcess = pty.spawn(shell, [], {
    name: 'xterm-256color',
    cols: 80,
    rows: 30,
    cwd: process.env.HOME,
    env: { ...process.env, COLORTERM: 'truecolor' } as Record<string, string>
  })

  ptyProcess.onData((data) => {
    if (mainWindow) {
      mainWindow.webContents.send('pty:data', data)
    }
  })

  ptyProcess.onExit(() => {
    app.quit()
  })

  ipcMain.on('pty:input', (_, data) => {
    ptyProcess.write(data)
  })

  ipcMain.on('pty:resize', (_, { cols, rows }) => {
    ptyProcess.resize(cols, rows)
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
