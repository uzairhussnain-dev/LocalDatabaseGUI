import React, { useMemo, useCallback } from 'react'
import { AgGridReact } from 'ag-grid-react'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-alpine.css'

/**
 * DataGrid — renders query results in ag-grid with auto-generated columns.
 *
 * Props:
 *   tableName   {string}   — name of the currently viewed table
 *   rows        {object[]} — array of row objects
 *   columns     {string[]} — ordered column names
 *   totalCount  {number}   — total rows in the table (may exceed `rows`)
 *   isLoading   {boolean}
 *   error       {string|null}
 */
export default function DataGrid({
  tableName,
  rows,
  columns,
  totalCount,
  isLoading,
  error,
}) {
  // ── Build ag-grid column definitions from the column list ──
  const colDefs = useMemo(() => {
    if (!columns || columns.length === 0) return []

    return columns.map((col) => ({
      field: col,
      headerName: col,
      sortable: true,
      resizable: true,
      filter: true,
      minWidth: 80,
      tooltipField: col,
      cellRenderer: NullCellRenderer,
      // First column gets a row-index "pinned" feel
      ...(columns.indexOf(col) === 0 ? { pinned: null, checkboxSelection: false } : {}),
    }))
  }, [columns])

  const defaultColDef = useMemo(
    () => ({
      flex: 1,
      minWidth: 100,
      resizable: true,
      sortable: true,
      filter: true,
    }),
    []
  )

  const onGridReady = useCallback((params) => {
    params.api.sizeColumnsToFit()
  }, [])

  // ── States ──
  if (!tableName) return <EmptyPrompt />
  if (isLoading)  return <LoadingState tableName={tableName} />
  if (error)      return <ErrorState message={error} />
  if (!rows || rows.length === 0) return <EmptyTable tableName={tableName} />

  const isTruncated = totalCount > rows.length

  return (
    <div className="flex flex-col h-full animate-fade-in">
      {/* ── Table header bar ── */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 flex-shrink-0">
        <div className="flex items-center gap-3">
          <svg className="w-4 h-4 text-brand-400" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M3 9h18M3 15h18M9 3v18" />
          </svg>
          <h1 className="text-base font-semibold text-white font-mono">{tableName}</h1>
        </div>

        <div className="flex items-center gap-3">
          {isTruncated && (
            <span className="badge badge-info">
              Showing first {rows.length} of {totalCount.toLocaleString()} rows
            </span>
          )}
          <span className="badge badge-success">
            <svg className="w-2.5 h-2.5" viewBox="0 0 8 8" fill="currentColor">
              <circle cx="4" cy="4" r="4" />
            </svg>
            {rows.length} rows · {columns.length} cols
          </span>
        </div>
      </div>

      {/* ── AG Grid ── */}
      <div className="flex-1 overflow-hidden ag-theme-alpine-dark">
        <AgGridReact
          rowData={rows}
          columnDefs={colDefs}
          defaultColDef={defaultColDef}
          onGridReady={onGridReady}
          animateRows
          enableCellTextSelection
          suppressMovableColumns={false}
          rowSelection="single"
          suppressCellFocus={false}
          tooltipShowDelay={600}
        />
      </div>

      {/* ── Footer ── */}
      <footer className="flex items-center justify-between px-5 py-2 border-t border-white/10 bg-surface-950/50 flex-shrink-0">
        <p className="text-xs text-slate-500">
          Total rows in table:{' '}
          <span className="text-slate-300 font-semibold font-mono">
            {totalCount.toLocaleString()}
          </span>
        </p>
        {isTruncated && (
          <p className="text-xs text-amber-500/80">
            ⚠ Only the first {rows.length} rows are displayed.
          </p>
        )}
      </footer>
    </div>
  )
}

// ── Custom cell renderer for null / undefined values ──
function NullCellRenderer({ value }) {
  if (value === null || value === undefined) {
    return <span className="italic text-slate-600 text-xs">NULL</span>
  }
  if (typeof value === 'object') {
    return (
      <span className="font-mono text-xs text-slate-400">{JSON.stringify(value)}</span>
    )
  }
  return <span>{String(value)}</span>
}

// ── Placeholder states ──
function EmptyPrompt() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-5 text-center px-8">
      <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center animate-glow">
        <svg className="w-9 h-9 text-brand-500" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M3 9h18M3 15h18M9 3v18" />
        </svg>
      </div>
      <div>
        <h2 className="text-lg font-semibold text-slate-300 mb-1">Select a table</h2>
        <p className="text-sm text-slate-600 max-w-xs leading-relaxed">
          Choose a table from the sidebar to view its data.
        </p>
      </div>
    </div>
  )
}

function LoadingState({ tableName }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-2 border-brand-600/30 border-t-brand-500 animate-spin" />
      </div>
      <p className="text-sm text-slate-400">
        Loading <span className="font-mono text-brand-300">{tableName}</span>…
      </p>
    </div>
  )
}

function EmptyTable({ tableName }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4">
      <svg className="w-14 h-14 text-slate-700" viewBox="0 0 24 24" fill="none"
           stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M3 9h18" />
      </svg>
      <div className="text-center">
        <p className="text-slate-400 font-medium">
          <span className="font-mono text-brand-300">{tableName}</span> is empty
        </p>
        <p className="text-xs text-slate-600 mt-1">This table has no rows.</p>
      </div>
    </div>
  )
}

function ErrorState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 px-8">
      <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
        <svg className="w-7 h-7 text-red-400" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>
      <div className="text-center max-w-sm">
        <p className="text-red-400 font-semibold mb-1">Error loading table</p>
        <p className="text-xs text-slate-500 font-mono leading-relaxed break-all">{message}</p>
      </div>
    </div>
  )
}
