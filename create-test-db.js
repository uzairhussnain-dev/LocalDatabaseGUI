const path = require('path')
const fs   = require('fs')

async function main() {
  const initSqlJs = require('sql.js')
  const SQL = await initSqlJs()
  const db  = new SQL.Database()

  db.run(`
    CREATE TABLE users (
      id    INTEGER PRIMARY KEY,
      name  TEXT,
      email TEXT,
      age   INTEGER,
      city  TEXT
    )
  `)
  db.run(`INSERT INTO users VALUES (1, 'Alice Smith',  'alice@example.com',  30, 'New York')`)
  db.run(`INSERT INTO users VALUES (2, 'Bob Jones',   'bob@example.com',    25, 'London')`)
  db.run(`INSERT INTO users VALUES (3, 'Carol White', 'carol@example.com',  35, 'Sydney')`)
  db.run(`INSERT INTO users VALUES (4, 'Dave Brown',  'dave@example.com',   28, 'Tokyo')`)
  db.run(`INSERT INTO users VALUES (5, 'Eve Davis',   'eve@example.com',    22, 'Paris')`)

  db.run(`
    CREATE TABLE products (
      id    INTEGER PRIMARY KEY,
      name  TEXT,
      price REAL,
      stock INTEGER,
      category TEXT
    )
  `)
  db.run(`INSERT INTO products VALUES (1, 'Widget A', 9.99,  100, 'Widgets')`)
  db.run(`INSERT INTO products VALUES (2, 'Widget B', 19.99, 50,  'Widgets')`)
  db.run(`INSERT INTO products VALUES (3, 'Gizmo X',  4.49,  200, 'Gizmos')`)
  db.run(`INSERT INTO products VALUES (4, 'Gadget Z',  29.99, 30, 'Gadgets')`)

  db.run(`
    CREATE TABLE orders (
      id         INTEGER PRIMARY KEY,
      user_id    INTEGER,
      product_id INTEGER,
      quantity   INTEGER,
      total      REAL,
      created_at TEXT
    )
  `)
  db.run(`INSERT INTO orders VALUES (1, 1, 2, 3, 59.97, '2024-01-15')`)
  db.run(`INSERT INTO orders VALUES (2, 2, 1, 1, 9.99,  '2024-01-16')`)
  db.run(`INSERT INTO orders VALUES (3, 3, 3, 5, 22.45, '2024-01-17')`)

  const data = db.export()
  const outPath = path.join(__dirname, 'test.db')
  fs.writeFileSync(outPath, Buffer.from(data))
  console.log('Created test.db at', outPath)
  db.close()
}

main().catch(console.error)
