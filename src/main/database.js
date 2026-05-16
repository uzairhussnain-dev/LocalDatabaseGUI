/**
 * database.js — All SQLite operations run here in the main process.
 *
 * Uses sql.js (pure WebAssembly) instead of better-sqlite3.
 * sql.js requires NO native compilation — works out of the box on all platforms.
 *
 * sql.js WASM file path note:
 *   sql.js ships a sql-wasm.wasm binary. In the main process we load it from
 *   node_modules/sql.js/dist/ using Node's fs.readFileSync so it works both
 *   in dev mode and in the packaged app.
 *
 * If you later want to switch to better-sqlite3 (for larger files / better perf):
 *   1. npm install better-sqlite3
 *   2. Install Visual Studio Build Tools (Desktop C++ workload)
 *   3. Run: npm run rebuild-native
 *   4. In electron-builder.json set "asar": false  (native .node can't be inside asar)
 */

const path = require('path')
const fs   = require('fs')

// ── Lazy-init sql.js ──────────────────────────────────────────────────────
let SQL     = null   // sql.js module (initialised once)
let db      = null   // Active Database instance
let dbPath  = null   // Path of the open file

/**
 * Initialise sql.js, loading the WASM binary from disk.
 * Called once before any DB operation.
 */
async function ensureSqlJs() {
  if (SQL) return

  // Locate the wasm file — works in dev (node_modules) and packaged (extraResources)
  const wasmPath = path.join(
    __dirname,
    '..',
    '..',
    'node_modules',
    'sql.js',
    'dist',
    'sql-wasm.wasm'
  )

  const wasmBinary = fs.readFileSync(wasmPath)
  const initSqlJs  = require('sql.js')
  SQL = await initSqlJs({ wasmBinary })
}

/**
 * Opens a SQLite database file.
 * @param {string} filePath
 * @returns {{ success: boolean, path?: string, error?: string }}
 */
async function openDatabase(filePath) {
  try {
    await ensureSqlJs()

    // Close previous connection
    if (db) {
      db.close()
      db = null
    }

    const fileBuffer = fs.readFileSync(filePath)
    db     = new SQL.Database(fileBuffer)
    dbPath = filePath

    return { success: true, path: filePath }
  } catch (err) {
    db     = null
    dbPath = null
    return { success: false, error: err.message }
  }
}

/**
 * Returns all user-created table names.
 * @returns {{ success: boolean, tables?: string[], error?: string }}
 */
function getTableNames() {
  if (!db) return { success: false, error: 'No database is open.' }

  try {
    const stmt   = db.prepare(
      `SELECT name FROM sqlite_master
       WHERE type = 'table' AND name NOT LIKE 'sqlite_%'
       ORDER BY name`
    )
    const tables = []
    while (stmt.step()) {
      tables.push(stmt.getAsObject().name)
    }
    stmt.free()
    return { success: true, tables }
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Fetches the first `limit` rows from a table plus total row count.
 * @param {string} tableName
 * @param {number} limit
 * @returns {{ success: boolean, rows?: object[], columns?: string[], totalCount?: number, error?: string }}
 */
function getTableData(tableName, limit = 100) {
  if (!db) return { success: false, error: 'No database is open.' }

  // Sanitise: only allow word characters and spaces
  if (!/^[\w\s]+$/.test(tableName)) {
    return { success: false, error: 'Invalid table name.' }
  }

  try {
    const quoted = `"${tableName.replace(/"/g, '""')}"`

    // Fetch rows
    const stmt    = db.prepare(`SELECT * FROM ${quoted} LIMIT ?`)
    stmt.bind([limit])

    const rows    = []
    let   columns = []

    while (stmt.step()) {
      if (columns.length === 0) {
        columns = stmt.getColumnNames()
      }
      rows.push(stmt.getAsObject())
    }
    stmt.free()

    // If table is empty, still try to get column names via table_info
    if (columns.length === 0) {
      const infoStmt = db.prepare(`PRAGMA table_info(${quoted})`)
      while (infoStmt.step()) {
        columns.push(infoStmt.getAsObject().name)
      }
      infoStmt.free()
    }

    // Row count
    const countStmt = db.prepare(`SELECT COUNT(*) as count FROM ${quoted}`)
    countStmt.step()
    const totalCount = countStmt.getAsObject().count
    countStmt.free()

    return { success: true, rows, columns, totalCount }
  } catch (err) {
    return { success: false, error: err.message }
  }
}

/**
 * Closes the active database (called on app quit).
 */
function closeDatabase() {
  if (db) {
    db.close()
    db     = null
    dbPath = null
  }
}

module.exports = { openDatabase, getTableNames, getTableData, closeDatabase }
