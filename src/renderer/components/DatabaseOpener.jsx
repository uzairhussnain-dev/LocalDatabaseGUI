import React from 'react'

/**
 * DatabaseOpener — top bar with the "Open Database" button.
 * Shows the currently open file path once a database is loaded.
 */
export default function DatabaseOpener({ currentPath, onOpen, isLoading }) {
  return (
    <header className="drag-region flex items-center justify-between px-5 py-3 border-b border-white/10 bg-surface-900/80 backdrop-blur-md z-10 flex-shrink-0">
      {/* ── Brand ── */}
      <div className="flex items-center gap-3 no-drag">
        <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center shadow-lg shadow-brand-600/30">
          <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="12" cy="5" rx="9" ry="3" />
            <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
            <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
          </svg>
        </div>
        <span className="text-base font-bold tracking-tight text-white">SQLite Browser</span>
      </div>

      {/* ── Current file pill ── */}
      <div className="flex-1 mx-6 no-drag">
        {currentPath ? (
          <div className="flex items-center gap-2 animate-fade-in">
            <span className="badge badge-success">
              <svg className="w-2.5 h-2.5" viewBox="0 0 8 8" fill="currentColor">
                <circle cx="4" cy="4" r="4" />
              </svg>
              Connected
            </span>
            <span
              title={currentPath}
              className="text-xs font-mono text-slate-400 truncate max-w-xs"
            >
              {currentPath}
            </span>
          </div>
        ) : (
          <p className="text-xs text-slate-600 italic">No database open</p>
        )}
      </div>

      {/* ── Open button ── */}
      <button
        id="btn-open-database"
        className="btn-primary no-drag"
        onClick={onOpen}
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <Spinner />
            Opening…
          </>
        ) : (
          <>
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            </svg>
            Open Database
          </>
        )}
      </button>
    </header>
  )
}

function Spinner() {
  return (
    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}
