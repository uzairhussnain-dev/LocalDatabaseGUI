import React, { useState } from 'react'

/**
 * TableList — left sidebar listing all tables in the open database.
 * Highlights the selected table and supports a search filter.
 */
export default function TableList({ tables, selectedTable, onSelectTable, isLoading }) {
  const [search, setSearch] = useState('')

  const filtered = tables.filter((t) =>
    t.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <aside className="w-64 flex-shrink-0 flex flex-col bg-surface-900 border-r border-white/10 overflow-hidden">
      {/* ── Header ── */}
      <div className="px-4 pt-4 pb-3 border-b border-white/10">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">
          Tables
          {tables.length > 0 && (
            <span className="ml-2 badge badge-info">{tables.length}</span>
          )}
        </h2>

        {/* Search */}
        {tables.length > 3 && (
          <div className="relative">
            <svg
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500"
              viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              id="input-table-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter tables…"
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-8 pr-3 py-1.5
                         text-xs text-slate-300 placeholder-slate-600
                         focus:outline-none focus:border-brand-500/50 focus:bg-white/8
                         transition-colors duration-150"
            />
          </div>
        )}
      </div>

      {/* ── Table items ── */}
      <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
        {isLoading ? (
          <LoadingSkeleton />
        ) : filtered.length === 0 ? (
          <EmptyState hasSearch={search.length > 0} hasTables={tables.length > 0} />
        ) : (
          filtered.map((table, idx) => (
            <button
              key={table}
              id={`table-item-${idx}`}
              onClick={() => onSelectTable(table)}
              className={`sidebar-item w-full text-left animate-slide-left ${
                selectedTable === table ? 'active' : ''
              }`}
              style={{ animationDelay: `${idx * 30}ms` }}
            >
              {/* Table icon */}
              <svg className="w-3.5 h-3.5 flex-shrink-0" viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M3 9h18M3 15h18M9 3v18" />
              </svg>
              <span className="truncate">{table}</span>
            </button>
          ))
        )}
      </nav>

      {/* ── Footer hint ── */}
      {tables.length === 0 && !isLoading && (
        <div className="px-4 py-3 border-t border-white/10">
          <p className="text-xs text-slate-600 text-center leading-relaxed">
            Open a <span className="text-slate-500">.db</span> or{' '}
            <span className="text-slate-500">.sqlite</span> file to get started.
          </p>
        </div>
      )}
    </aside>
  )
}

function LoadingSkeleton() {
  return (
    <>
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className="h-9 rounded-lg bg-white/5 animate-pulse"
          style={{ animationDelay: `${i * 80}ms` }}
        />
      ))}
    </>
  )
}

function EmptyState({ hasSearch, hasTables }) {
  if (hasSearch && hasTables) {
    return (
      <p className="text-center text-xs text-slate-600 py-6">No tables match your filter.</p>
    )
  }
  return (
    <div className="flex flex-col items-center justify-center py-10 gap-3">
      <svg className="w-10 h-10 text-slate-700" viewBox="0 0 24 24" fill="none"
           stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M3 9h18M3 15h18M9 3v18" />
      </svg>
      <p className="text-xs text-slate-600 text-center">No tables found</p>
    </div>
  )
}
