import React, { useState, useCallback } from 'react'
import DatabaseOpener from './components/DatabaseOpener.jsx'
import TableList from './components/TableList.jsx'
import DataGrid from './components/DataGrid.jsx'

/**
 * App — root component.
 *
 * State machine:
 *   - dbPath:          currently open database file path (or null)
 *   - tables:          list of table names
 *   - selectedTable:   which table is active in the sidebar
 *   - tableData:       { rows, columns, totalCount } for the active table
 *   - loading:         { db: bool, tables: bool, data: bool }
 *   - error:           { global: string|null, data: string|null }
 */
export default function App() {
  const [dbPath, setDbPath]           = useState(null)
  const [tables, setTables]           = useState([])
  const [selectedTable, setSelected]  = useState(null)
  const [tableData, setTableData]     = useState({ rows: [], columns: [], totalCount: 0 })
  const [loading, setLoading]         = useState({ db: false, tables: false, data: false })
  const [error, setError]             = useState({ global: null, data: null })

  // ── Open a database file ──
  const handleOpen = useCallback(async () => {
    setLoading((l) => ({ ...l, db: true }))
    setError({ global: null, data: null })

    try {
      const result = await window.electronAPI.openDatabase()

      if (!result.success) {
        // User cancelled or file open failed
        if (result.error !== 'No file selected.') {
          setError((e) => ({ ...e, global: result.error }))
        }
        return
      }

      setDbPath(result.path)
      setSelected(null)
      setTableData({ rows: [], columns: [], totalCount: 0 })

      // Fetch table names
      setLoading((l) => ({ ...l, tables: true }))
      const tableResult = await window.electronAPI.getTableNames()

      if (!tableResult.success) {
        setError((e) => ({ ...e, global: tableResult.error }))
        setTables([])
      } else {
        setTables(tableResult.tables)
      }
    } catch (err) {
      setError((e) => ({ ...e, global: err.message }))
    } finally {
      setLoading({ db: false, tables: false, data: false })
    }
  }, [])

  // ── Load data for a selected table ──
  const handleSelectTable = useCallback(async (tableName) => {
    if (tableName === selectedTable) return

    setSelected(tableName)
    setError((e) => ({ ...e, data: null }))
    setLoading((l) => ({ ...l, data: true }))

    try {
      const result = await window.electronAPI.getTableData(tableName, 100)

      if (!result.success) {
        setError((e) => ({ ...e, data: result.error }))
        setTableData({ rows: [], columns: [], totalCount: 0 })
      } else {
        setTableData({
          rows: result.rows,
          columns: result.columns,
          totalCount: result.totalCount,
        })
      }
    } catch (err) {
      setError((e) => ({ ...e, data: err.message }))
    } finally {
      setLoading((l) => ({ ...l, data: false }))
    }
  }, [selectedTable])

  return (
    <div className="flex flex-col h-screen bg-surface-900 text-slate-200 overflow-hidden">
      {/* ── Top bar ── */}
      <DatabaseOpener
        currentPath={dbPath}
        onOpen={handleOpen}
        isLoading={loading.db}
      />

      {/* ── Global error toast ── */}
      {error.global && (
        <div className="mx-4 mt-3 flex items-center gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm animate-fade-in">
          <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{error.global}</span>
          <button
            className="ml-auto text-red-400 hover:text-red-200 transition-colors"
            onClick={() => setError((e) => ({ ...e, global: null }))}
          >
            ✕
          </button>
        </div>
      )}

      {/* ── Main layout: sidebar + content ── */}
      <div className="flex flex-1 overflow-hidden">
        <TableList
          tables={tables}
          selectedTable={selectedTable}
          onSelectTable={handleSelectTable}
          isLoading={loading.tables}
        />

        {/* ── Right content pane ── */}
        <main className="flex-1 flex flex-col overflow-hidden bg-surface-950">
          <DataGrid
            tableName={selectedTable}
            rows={tableData.rows}
            columns={tableData.columns}
            totalCount={tableData.totalCount}
            isLoading={loading.data}
            error={error.data}
          />
        </main>
      </div>
    </div>
  )
}
