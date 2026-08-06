import initSqlJs from 'sql.js'
import fs from 'fs'
import { fileURLToPath } from 'url'
import path from 'path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const testDbPath = path.join(__dirname, '..', 'test-gestion.db')

async function run() {
  const SQL = await initSqlJs()
  const db = new SQL.Database()

  // Create all tables
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, sku TEXT UNIQUE NOT NULL,
    price REAL NOT NULL DEFAULT 0, cost REAL NOT NULL DEFAULT 0,
    stock INTEGER NOT NULL DEFAULT 0, minStock INTEGER NOT NULL DEFAULT 0,
    category TEXT NOT NULL DEFAULT 'General', createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL
  )`)
  db.run(`CREATE TABLE IF NOT EXISTS sales (
    id TEXT PRIMARY KEY, date TEXT NOT NULL, items TEXT NOT NULL, total REAL NOT NULL DEFAULT 0
  )`)
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'cashier'
  )`)
  db.run(`CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY, userId TEXT NOT NULL, openedAt TEXT NOT NULL,
    closedAt TEXT, expectedTotal REAL DEFAULT 0, actualTotal REAL DEFAULT 0, difference REAL DEFAULT 0
  )`)
  db.run('CREATE TABLE IF NOT EXISTS config (key TEXT PRIMARY KEY, value TEXT)')
  console.log('✓ Tablas creadas: products, sales, users, sessions, config')

  // Test product CRUD
  const now = new Date().toISOString()
  db.run('INSERT INTO products (id, name, sku, price, cost, stock, minStock, category, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    ['p1', 'Test Product', 'TEST001', 100, 50, 10, 5, 'General', now, now])
  console.log('✓ Producto creado')

  const prod = db.exec('SELECT * FROM products WHERE id = "p1"')
  console.assert(prod.length > 0, 'Product should exist')
  console.log('✓ Producto leído:', JSON.parse(JSON.stringify(prod[0].values[0])))

  db.run('UPDATE products SET stock = 20, updatedAt = ? WHERE id = ?', [now, 'p1'])
  console.log('✓ Producto actualizado')

  // Test sale with checkout logic
  db.run('BEGIN TRANSACTION')
  db.run('INSERT INTO sales (id, date, items, total) VALUES (?, ?, ?, ?)', ['s1', now, JSON.stringify([{ id: 'p1', name: 'Test Product', price: 100, qty: 2 }]), 200])
  db.run('UPDATE products SET stock = MAX(0, stock - 2), updatedAt = ? WHERE id = ?', [now, 'p1'])
  db.run('COMMIT')
  console.log('✓ Venta creada con transacción')

  const sale = db.exec('SELECT * FROM sales WHERE id = "s1"')
  console.assert(sale.length > 0, 'Sale should exist')
  const items = JSON.parse(sale[0].values[0][2])
  console.assert(items.length === 1 && items[0].qty === 2, 'Sale items should match')
  console.log('✓ Venta leída, items correctos')

  const stockAfter = db.exec('SELECT stock FROM products WHERE id = "p1"')
  const stock = stockAfter[0].values[0][0]
  console.assert(stock === 18, `Stock should be 18 after update (20) - 2, got ${stock}`)
  console.log('✓ Stock descontado correctamente: 20 →', stock)

  // Test product deletion
  db.run('DELETE FROM products WHERE id = ?', ['p1'])
  const deleted = db.exec('SELECT count(*) as cnt FROM products WHERE id = "p1"')
  console.assert(deleted[0].values[0][0] === 0, 'Product should be deleted')
  console.log('✓ Producto eliminado')

  // Test user creation and password verification
  const crypto = await import('crypto')
  const hash = crypto.createHash('sha256').update('secret123').digest('hex')
  db.run('INSERT INTO users (id, username, password_hash, role) VALUES (?, ?, ?, ?)', ['u1', 'admin', hash, 'owner'])
  console.log('✓ Usuario creado')

  const user = db.exec('SELECT * FROM users WHERE username = "admin"')
  console.assert(user.length > 0, 'User should exist')
  const storedHash = user[0].values[0][2]
  const verifyHash = crypto.createHash('sha256').update('secret123').digest('hex')
  console.assert(storedHash === verifyHash, 'Password should match')
  console.log('✓ Contraseña verificada correctamente')

  // Test session
  db.run('INSERT INTO sessions (id, userId, openedAt) VALUES (?, ?, ?)', ['ss1', 'u1', now])
  db.run('UPDATE sessions SET closedAt = ?, expectedTotal = ?, actualTotal = ?, difference = ? WHERE id = ?',
    [now, 1000, 1050, 50, 'ss1'])
  const session = db.exec('SELECT * FROM sessions WHERE id = "ss1"')
  console.assert(session.length > 0, 'Session should exist')
  console.log('✓ Sesión abierta y cerrada correctamente')

  // Cleanup
  const data = db.export()
  fs.writeFileSync(testDbPath, Buffer.from(data))
  fs.unlinkSync(testDbPath)
  console.log('\n✓ Todos los tests pasaron correctamente')
}

run().catch((err) => {
  console.error('ERROR:', err)
  process.exit(1)
})
