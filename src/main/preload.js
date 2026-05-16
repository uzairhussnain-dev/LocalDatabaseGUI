/**
 * preload.js — Runs in an isolated context between the main process and renderer.
 *
 * Security model:
 *   - contextIsolation: true   → renderer cannot access Node / Electron APIs directly
 *   - nodeIntegration: false   → no require() in renderer
 *   - Only safe, typed IPC wrappers are exposed via contextBridge
 */

const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  /**
   * Opens a native file picker and returns a result object.
   * @returns {Promise<{ success: boolean, path?: string, error?: string }>}
   */
  openDatabase: () => ipcRenderer.invoke('db:open'),

  /**
   * Returns all user table names from the currently open database.
   * @returns {Promise<{ success: boolean, tables?: string[], error?: string }>}
   */
  getTableNames: () => ipcRenderer.invoke('db:getTableNames'),

  /**
   * Returns rows + column metadata + total count for a given table.
   * @param {string} tableName
   * @param {number} [limit=100]
   * @returns {Promise<{ success: boolean, rows?: object[], columns?: string[], totalCount?: number, error?: string }>}
   */
  getTableData: (tableName, limit) =>
    ipcRenderer.invoke('db:getTableData', tableName, limit),
})
