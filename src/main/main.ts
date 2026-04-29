import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import { initDatabase } from './db'
import { broadcastFocusEvent, registerIpcHandlers } from './ipc'

const isDev = !app.isPackaged

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1180,
    minHeight: 760,
    backgroundColor: '#08090c',
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  win.on('blur', () => broadcastFocusEvent(win, 'blur'))
  win.on('focus', () => broadcastFocusEvent(win, 'focus'))

  if (isDev) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL ?? 'http://127.0.0.1:5173')
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }

  return win
}

app.whenReady().then(async () => {
  await initDatabase(app.getPath('userData'), app.getPath('home'))
  registerIpcHandlers(ipcMain)
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
