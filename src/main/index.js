/**
 * index.js — Electron main entry point.
 *
 * Responsibilities:
 *   1. Create the BrowserWindow (secure defaults)
 *   2. Load renderer (Vite dev server in dev / built HTML in prod)
 *   3. Register IPC handlers that delegate to database.js
 */

const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const path = require('path')
const { openDatabase, getTableNames, getTableData, closeDatabase } = require('./database')

const isDev = process.env.NODE_ENV === 'development'

// --------------------------------------------------------------------------
// Window creation
// --------------------------------------------------------------------------
function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#0f172a',   // matches surface-900 in Tailwind theme
    titleBarStyle: 'hiddenInset', // macOS: native traffic lights, seamless title bar
    frame: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,   // REQUIRED — renderer cannot access Node internals
      nodeIntegration: false,   // REQUIRED — no require() in renderer
      sandbox: false,           // false is needed so preload.js can use require()
    },
  })

  if (isDev) {
    // Load from Vite dev server
    win.loadURL('http://localhost:5173')
    win.webContents.openDevTools()
  } else {
    // Load from built files
    win.loadFile(path.join(__dirname, '..', '..', 'dist', 'index.html'))
  }

  return win
}

// --------------------------------------------------------------------------
// App lifecycle
// --------------------------------------------------------------------------
app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    // macOS: re-create window when dock icon clicked with no windows open
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  closeDatabase()
  if (process.platform !== 'darwin') app.quit()
})

app.on('before-quit', () => {
  closeDatabase()
})

// --------------------------------------------------------------------------
// IPC handlers — all SQLite work happens in the main process
// --------------------------------------------------------------------------

/** Open a .db / .sqlite file via native dialog */
ipcMain.handle('db:open', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    title: 'Open SQLite Database',
    filters: [
      { name: 'SQLite Databases', extensions: ['db', 'sqlite', 'sqlite3', 's3db', 'sl3'] },
      { name: 'All Files', extensions: ['*'] },
    ],
    properties: ['openFile'],
  })

  if (canceled || filePaths.length === 0) {
    return { success: false, error: 'No file selected.' }
  }

  return openDatabase(filePaths[0])
})

/** Get all table names from the open database */
ipcMain.handle('db:getTableNames', () => {
  return getTableNames()
})

/** Get rows + count for a table */
ipcMain.handle('db:getTableData', (_event, tableName, limit) => {
  return getTableData(tableName, limit)
})
