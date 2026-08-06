import initSqlJs from 'sql.js'
import path from 'path'
import fs from 'fs'
import { app } from 'electron'
import { fileURLToPath } from 'url'
import { createHash } from 'crypto'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const WASM_PATH = path.join(__dirname, '..', 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm')

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6)
}



const DB_FILENAME = 'gestion-almacen.db'

let db = null
let dbPath = null
let dbInitPromise = null

export async function initDatabase(filePath) {
  let SQL
  try {
    SQL = await initSqlJs({ locateFile: () => WASM_PATH })
  } catch (err) {
    console.error('FATAL: cannot init sql.js WASM at', WASM_PATH, err)
    throw err
  }
  dbPath = filePath

  // Ensure the directory exists — otherwise save() fails silently
  const dbDir = path.dirname(dbPath)
  if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true })

  // Recover from .tmp if main db is missing or corrupted
  const tmpPath = dbPath + '.tmp'
  try {
    const buffer = fs.readFileSync(dbPath)
    db = new SQL.Database(buffer)
  } catch (e) {
    try {
      const tmpBuffer = fs.readFileSync(tmpPath)
      db = new SQL.Database(tmpBuffer)
      fs.renameSync(tmpPath, dbPath)
      console.warn('Recovered database from .tmp backup')
    } catch (_) {
      console.warn('Creating new database:', e?.message)
      db = new SQL.Database()
    }
  }

  // Daily auto-backup
  try {
    const backupDir = path.join(path.dirname(dbPath), 'backups')
    const backupFile = path.join(backupDir, `gestion-almacen-${new Date().toISOString().slice(0, 10)}.db`)
    if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true })
    if (!fs.existsSync(backupFile)) {
      const data = db.export()
      fs.writeFileSync(backupFile, Buffer.from(data))
    }
  } catch (e) {
    console.warn('Auto-backup skipped:', e?.message)
  }

  db.run(`CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    sku TEXT UNIQUE NOT NULL,
    price REAL NOT NULL DEFAULT 0,
    cost REAL NOT NULL DEFAULT 0,
    stock INTEGER NOT NULL DEFAULT 0,
    minStock INTEGER NOT NULL DEFAULT 0,
    category TEXT NOT NULL DEFAULT 'General',
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  )`)

  db.run(`CREATE TABLE IF NOT EXISTS sales (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL,
    items TEXT NOT NULL,
    total REAL NOT NULL DEFAULT 0,
    userId TEXT DEFAULT '',
    username TEXT DEFAULT ''
  )`)

  db.run(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'cashier'
  )`)

  db.run(SESSIONS_SCHEMA)

  db.run('CREATE TABLE IF NOT EXISTS config (key TEXT PRIMARY KEY, value TEXT)')

  try { db.run('ALTER TABLE sales ADD COLUMN userId TEXT DEFAULT \'\'') } catch (_) {}
  try { db.run('ALTER TABLE sales ADD COLUMN username TEXT DEFAULT \'\'') } catch (_) {}

  migrateFromConfig()

  const userCount = db.exec("SELECT count(*) as cnt FROM users")
  const count = userCount[0]?.values[0]?.[0] || 0
  if (count === 0) {
    const hash = createHash('sha256').update('admin').digest('hex')
    db.run("INSERT INTO users (id, username, password_hash, role) VALUES (?, ?, ?, ?)",
      [makeId(), 'admin', hash, 'owner'])
    try { save() } catch (e) { console.error('init: first save failed (app will still start)', e?.message) }
  }

  return db
}

function migrateFromConfig() {
  const hasProducts = db.exec("SELECT count(*) as cnt FROM products").length > 0
  const countResult = db.exec("SELECT count(*) as cnt FROM products")
  if (countResult.length > 0 && countResult[0].values[0][0] > 0) return

  const stmt = db.prepare('SELECT value FROM config WHERE key = ?')

  stmt.bind(['products'])
  if (stmt.step()) {
    try {
      const oldProducts = JSON.parse(stmt.getAsObject().value)
      if (Array.isArray(oldProducts) && oldProducts.length > 0) {
        const insert = db.prepare('INSERT OR IGNORE INTO products (id, name, sku, price, cost, stock, minStock, category, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        for (const p of oldProducts) {
          const now = new Date().toISOString()
          insert.run([p.id, p.name, p.sku, Number(p.price) || 0, Number(p.cost) || 0, Number(p.stock) || 0, Number(p.minStock) || 0, p.category || 'General', p.createdAt || now, now])
        }
        insert.free()
      }
    } catch (e) {
      console.error('Error migrating products:', e)
    }
    db.run('DELETE FROM config WHERE key = ?', ['products'])
  }

  stmt.bind(['sales'])
  if (stmt.step()) {
    try {
      const oldSales = JSON.parse(stmt.getAsObject().value)
      if (Array.isArray(oldSales) && oldSales.length > 0) {
        const insert = db.prepare('INSERT OR IGNORE INTO sales (id, date, items, total) VALUES (?, ?, ?, ?)')
        for (const s of oldSales) {
          insert.run([s.id, s.date, JSON.stringify(s.items || []), Number(s.total) || 0])
        }
        insert.free()
      }
    } catch (e) {
      console.error('Error migrating sales:', e)
    }
    db.run('DELETE FROM config WHERE key = ?', ['sales'])
  }

  stmt.free()
}

function save() {
  if (!db || !dbPath) throw new Error('save: db or dbPath is null')
  const data = db.export()
  if (!data || data.length === 0) throw new Error('save: db.export() returned empty')
  const tmpPath = dbPath + '.tmp'
  fs.writeFileSync(tmpPath, Buffer.from(data))
  fs.renameSync(tmpPath, dbPath)
  const stats = fs.statSync(dbPath)
  if (stats.size === 0) throw new Error('save: file written but size is 0')
}

export async function getDbPath() {
  if (dbPath) return dbPath
  return path.join(app.getPath('userData'), DB_FILENAME)
}

export async function ensureDb() {
  if (db) return
  if (dbInitPromise) return dbInitPromise
  dbInitPromise = (async () => {
    const filePath = await getDbPath()
    await initDatabase(filePath)
  })()
  return dbInitPromise
}

// ── Config ──

export async function getConfig(key) {
  await ensureDb()
  const stmt = db.prepare('SELECT value FROM config WHERE key = ?')
  stmt.bind([key])
  let result = null
  if (stmt.step()) {
    result = stmt.getAsObject().value
  }
  stmt.free()
  return result
}

export async function setConfig(key, value) {
  await ensureDb()
  db.run('INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)', [key, String(value)])
  save()
}

// ── Products ──

export async function getProducts() {
  await ensureDb()
  const stmt = db.prepare('SELECT * FROM products ORDER BY name ASC')
  const rows = []
  while (stmt.step()) {
    rows.push(stmt.getAsObject())
  }
  stmt.free()
  return rows.map(normalizeProduct)
}

export async function getProductById(id) {
  await ensureDb()
  const stmt = db.prepare('SELECT * FROM products WHERE id = ?')
  stmt.bind([id])
  let result = null
  if (stmt.step()) {
    result = normalizeProduct(stmt.getAsObject())
  }
  stmt.free()
  return result
}

export async function createProduct(data) {
  await ensureDb()
  const now = new Date().toISOString()
  const id = data.id || makeId()
  db.run(
    'INSERT INTO products (id, name, sku, price, cost, stock, minStock, category, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, data.name, data.sku, Number(data.price) || 0, Number(data.cost) || 0, Number(data.stock) || 0, Number(data.minStock) || 0, data.category || 'General', now, now]
  )
  save()
  return { id, name: data.name, sku: data.sku, price: Number(data.price) || 0, cost: Number(data.cost) || 0, stock: Number(data.stock) || 0, minStock: Number(data.minStock) || 0, category: data.category || 'General', createdAt: now, updatedAt: now }
}

export async function updateProduct(id, data) {
  await ensureDb()
  const current = await getProductById(id)
  if (!current) return null
  const now = new Date().toISOString()
  const name = data.name ?? current.name
  const sku = data.sku ?? current.sku
  const price = data.price !== undefined ? Number(data.price) : current.price
  const cost = data.cost !== undefined ? Number(data.cost) : current.cost
  const stock = data.stock !== undefined ? Number(data.stock) : current.stock
  const minStock = data.minStock !== undefined ? Number(data.minStock) : current.minStock
  const category = data.category ?? current.category

  db.run('UPDATE products SET name=?, sku=?, price=?, cost=?, stock=?, minStock=?, category=?, updatedAt=? WHERE id=?',
    [name, sku, price, cost, stock, minStock, category, now, id])
  save()
  return { ...current, name, sku, price, cost, stock, minStock, category, updatedAt: now }
}

export async function deleteProduct(id) {
  await ensureDb()
  db.run('DELETE FROM products WHERE id = ?', [id])
  save()
}

export async function updateProductStock(sku, delta) {
  await ensureDb()
  const stmt = db.prepare('SELECT * FROM products WHERE sku = ?')
  stmt.bind([sku])
  if (!stmt.step()) { stmt.free(); return null }
  const product = normalizeProduct(stmt.getAsObject())
  stmt.free()

  const newStock = Math.max(0, product.stock + delta)
  const now = new Date().toISOString()
  db.run('UPDATE products SET stock=?, updatedAt=? WHERE id=?', [newStock, now, product.id])
  save()
  return { ...product, stock: newStock, updatedAt: now }
}

// ── Sales ──

export async function getSales() {
  await ensureDb()
  const stmt = db.prepare('SELECT * FROM sales ORDER BY date DESC')
  const rows = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    try { row.items = JSON.parse(row.items) } catch { row.items = [] }
    row.total = Number(row.total)
    row.userId = row.userId || ''
    row.username = row.username || ''
    rows.push(row)
  }
  stmt.free()
  return rows
}

export async function createSale(data) {
  await ensureDb()
  const now = new Date().toISOString()
  const id = data.id || makeId()
  const items = typeof data.items === 'string' ? data.items : JSON.stringify(data.items || [])
  db.run('INSERT INTO sales (id, date, items, total) VALUES (?, ?, ?, ?)',
    [id, data.date || now, items, Number(data.total) || 0])
  save()
  return { id, date: data.date || now, items: JSON.parse(items), total: Number(data.total) || 0 }
}

export async function checkout(cart, total, user) {
  await ensureDb()
  const now = new Date().toISOString()
  const saleId = makeId()
  const userId = user?.id || ''
  const username = user?.username || ''

  try {
    db.run('BEGIN TRANSACTION')
    const items = JSON.stringify(cart)
    db.run('INSERT INTO sales (id, date, items, total, userId, username) VALUES (?, ?, ?, ?, ?, ?)', [saleId, now, items, Number(total), userId, username])
    for (const item of cart) {
      db.run('UPDATE products SET stock = MAX(0, stock - ?), updatedAt = ? WHERE id = ?', [item.qty, now, item.id])
    }
    db.run('COMMIT')
    save()
    return { id: saleId, date: now, items: cart, total: Number(total), userId, username }
  } catch (err) {
    try { db.run('ROLLBACK') } catch (_) {}
    throw err
  }
}

export async function voidSale(saleId) {
  await ensureDb()

  const stmt = db.prepare('SELECT * FROM sales WHERE id = ?')
  stmt.bind([saleId])
  if (!stmt.step()) { stmt.free(); return { error: 'Venta no encontrada' } }
  const sale = stmt.getAsObject()
  stmt.free()

  let items
  try { items = JSON.parse(sale.items) } catch { items = [] }

  try {
    db.run('BEGIN TRANSACTION')
    for (const item of items) {
      db.run('UPDATE products SET stock = stock + ?, updatedAt = ? WHERE id = ?', [item.qty, new Date().toISOString(), item.id])
    }
    db.run('DELETE FROM sales WHERE id = ?', [saleId])
    db.run('COMMIT')
    save()
    return { ok: true }
  } catch (err) {
    try { db.run('ROLLBACK') } catch (_) {}
    throw err
  }
}

// ── Users (FASE 2) ──

export async function getUsers() {
  await ensureDb()
  const stmt = db.prepare('SELECT id, username, role FROM users ORDER BY username ASC')
  const rows = []
  while (stmt.step()) { rows.push(stmt.getAsObject()) }
  stmt.free()
  return rows
}

export async function createUser(data) {
  await ensureDb()
  const id = makeId()
  const hash = createHash('sha256').update(data.password).digest('hex')
  db.run('INSERT INTO users (id, username, password_hash, role) VALUES (?, ?, ?, ?)', [id, data.username, hash, data.role || 'cashier'])
  save()
  return { id, username: data.username, role: data.role || 'cashier' }
}

export async function verifyPassword(username, password) {
  await ensureDb()
  const stmt = db.prepare('SELECT * FROM users WHERE username = ?')
  stmt.bind([username])
  if (!stmt.step()) { stmt.free(); return null }
  const user = stmt.getAsObject()
  stmt.free()
  const hash = createHash('sha256').update(password).digest('hex')
  if (hash !== user.password_hash) return null
  return { id: user.id, username: user.username, role: user.role }
}

export async function deleteUser(id) {
  await ensureDb()
  db.run('DELETE FROM users WHERE id = ?', [id])
  save()
}

export async function changePassword(id, currentPassword, newPassword) {
  await ensureDb()
  const stmt = db.prepare('SELECT * FROM users WHERE id = ?')
  stmt.bind([id])
  if (!stmt.step()) { stmt.free(); return { success: false, error: 'Usuario no encontrado' } }
  const user = stmt.getAsObject()
  stmt.free()
  const hash = createHash('sha256').update(currentPassword).digest('hex')
  if (hash !== user.password_hash) return { success: false, error: 'Contraseña actual incorrecta' }
  const newHash = createHash('sha256').update(newPassword).digest('hex')
  db.run('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, id])
  save()
  return { success: true }
}

// ── Sessions (FASE 3) ──

const SESSIONS_SCHEMA = `CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  openedAt TEXT NOT NULL,
  closedAt TEXT,
  expectedTotal REAL DEFAULT 0,
  actualTotal REAL DEFAULT 0,
  difference REAL DEFAULT 0
)`

export async function getSessions() {
  await ensureDb()
  db.run(SESSIONS_SCHEMA)
  const stmt = db.prepare('SELECT * FROM sessions ORDER BY openedAt DESC')
  const rows = []
  while (stmt.step()) {
    const r = stmt.getAsObject()
    r.expectedTotal = Number(r.expectedTotal)
    r.actualTotal = Number(r.actualTotal)
    r.difference = Number(r.difference)
    rows.push(r)
  }
  stmt.free()
  return rows
}

export async function createSession(data) {
  await ensureDb()
  db.run(SESSIONS_SCHEMA)
  const id = makeId()
  const now = new Date().toISOString()
  db.run('INSERT INTO sessions (id, userId, openedAt) VALUES (?, ?, ?)', [id, data.userId, now])
  save()
  return { id, userId: data.userId, openedAt: now, closedAt: null, expectedTotal: 0, actualTotal: 0, difference: 0 }
}

export async function closeSession(id, data) {
  await ensureDb()
  const now = new Date().toISOString()
  db.run('UPDATE sessions SET closedAt=?, expectedTotal=?, actualTotal=?, difference=? WHERE id=?',
    [now, Number(data.expectedTotal) || 0, Number(data.actualTotal) || 0, (Number(data.actualTotal) || 0) - (Number(data.expectedTotal) || 0), id])
  save()
}

export async function deleteSession(id) {
  await ensureDb()
  db.run('DELETE FROM sessions WHERE id = ?', [id])
  save()
}

export async function getDbStatus() {
  try {
    const status = {
      dbPath: dbPath || null,
      dbExists: dbPath ? fs.existsSync(dbPath) : false,
      dbSize: dbPath && fs.existsSync(dbPath) ? fs.statSync(dbPath).size : 0,
      tmpExists: dbPath ? fs.existsSync(dbPath + '.tmp') : false,
      tmpSize: dbPath && fs.existsSync(dbPath + '.tmp') ? fs.statSync(dbPath + '.tmp').size : 0,
      dbInitialized: db !== null,
      productCount: 0,
      saleCount: 0,
      userCount: 0,
    }
    if (db) {
      try {
        const r = db.exec('SELECT count(*) as cnt FROM products')
        status.productCount = r[0]?.values[0]?.[0] || 0
        const r2 = db.exec('SELECT count(*) as cnt FROM sales')
        status.saleCount = r2[0]?.values[0]?.[0] || 0
        const r3 = db.exec('SELECT count(*) as cnt FROM users')
        status.userCount = r3[0]?.values[0]?.[0] || 0
      } catch (_) {}
    }
    return status
  } catch (e) {
    return { error: e.message }
  }
}

export async function resetDatabase() {
  await ensureDb()
  db.run('DELETE FROM sessions')
  db.run('DELETE FROM sales')
  db.run('DELETE FROM products')
  db.run('DELETE FROM users')
  db.run('DELETE FROM config')
  save()
}

function normalizeProduct(p) {
  return {
    ...p,
    price: Number(p.price),
    cost: Number(p.cost),
    stock: Number(p.stock),
    minStock: Number(p.minStock),
  }
}
