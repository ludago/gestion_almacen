import { useState, useEffect } from "react"
import { ShoppingCart, PackagePlus, Package, LayoutDashboard, Users, Wallet, Sun, Moon, Download, Upload, Trash2, X, AlertTriangle } from "lucide-react"
import PosTab from "./components/PosTab"
import RestockTab from "./components/RestockTab"
import InventoryTab from "./components/InventoryTab"
import DashboardTab from "./components/DashboardTab"
import UserManagement from "./components/UserManagement"
import CashRegisterTab from "./components/CashRegisterTab"
import LoginScreen from "./components/LoginScreen"

import { uid, money } from "./utils"

const formatBytes = (b) => b < 1024 ? b + 'B' : (b / 1024).toFixed(1) + 'KB'

const SEED_PRODUCTS = [
  { id: uid(), name: "Coca-Cola 500ml", sku: "7790001", price: 1200, cost: 780, stock: 34, minStock: 10, category: "Bebidas" },
  { id: uid(), name: "Ibuprofeno 400mg x10", sku: "7790002", price: 2100, cost: 1300, stock: 6, minStock: 8, category: "Drugstore" },
  { id: uid(), name: "Papel higiénico x4", sku: "7790003", price: 1850, cost: 1150, stock: 22, minStock: 6, category: "Limpieza" },
  { id: uid(), name: "Shampoo 400ml", sku: "7790004", price: 3400, cost: 2200, stock: 3, minStock: 5, category: "Drugstore" },
  { id: uid(), name: "Alfajor triple", sku: "7790005", price: 900, cost: 520, stock: 48, minStock: 15, category: "Golosinas" },
]

const ALL_TABS = {
  owner: [
    { id: "pos", label: "Venta", icon: ShoppingCart },
    { id: "restock", label: "Reponer", icon: PackagePlus },
    { id: "inventory", label: "Inventario", icon: Package },
    { id: "dashboard", label: "Panel", icon: LayoutDashboard },
    { id: "cashreg", label: "Caja", icon: Wallet },
    { id: "users", label: "Usuarios", icon: Users },
  ],
  cashier: [
    { id: "pos", label: "Venta", icon: ShoppingCart },
    { id: "restock", label: "Reponer", icon: PackagePlus },
    { id: "inventory", label: "Inventario", icon: Package },
    { id: "dashboard", label: "Panel", icon: LayoutDashboard },
  ],
}

function loadSavedUser() {
  try {
    const raw = localStorage.getItem("session_user")
    if (raw) return JSON.parse(raw)
  } catch {}
  return null
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(loadSavedUser)
  const [tab, setTab] = useState("pos")
  const [products, setProducts] = useState([])
  const [sales, setSales] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark")
  const [dbStatus, setDbStatus] = useState(null)
  const [showResetModal, setShowResetModal] = useState(false)

  const handleLogin = (user) => {
    setCurrentUser(user)
    localStorage.setItem("session_user", JSON.stringify(user))
  }

  const handleLogout = () => {
    setCurrentUser(null)
    setTab("pos")
    localStorage.removeItem("session_user")
  }

  useEffect(() => {
    localStorage.setItem("theme", dark ? "dark" : "light")
    document.documentElement.classList.toggle("dark", dark)
  }, [dark])

  useEffect(() => {
    ;(async () => {
      try {
        let p = await window.api.getProducts()
        let s = await window.api.getSales()
        if (!p || p.length === 0) {
          for (const prod of SEED_PRODUCTS) {
            await window.api.createProduct(prod)
          }
          p = await window.api.getProducts()
        }
        setProducts(p || [])
        setSales(s || [])
      } catch (e) {
        console.error("Failed to load from DB, using seed data", e)
        setProducts(SEED_PRODUCTS)
        setSales([])
        showToast("Error cargando datos: " + e.message, "warn")
      } finally {
        setLoading(false)
      }
    })()
    window.api.getDbStatus().then(setDbStatus).catch(() => {})
  }, [])

  const showToast = (msg, kind = "ok") => {
    setToast({ msg, kind })
    setTimeout(() => setToast(null), 2200)
  }

  const handleCreateProduct = async (data) => {
    try {
      const created = await window.api.createProduct(data)
      setProducts(ps => [...ps, created])
      showToast(`${created.name} agregado al inventario`)
      return created
    } catch (e) {
      console.error("createProduct DB falló:", e)
      const fallback = { ...data, id: uid() }
      setProducts(ps => [...ps, fallback])
      showToast(`ERROR: datos no guardados en disco â€” ${e.message}`, "warn")
      return fallback
    }
  }

  const handleEditProduct = async (data) => {
    try {
      const updated = await window.api.updateProduct(data.id, data)
      if (updated) {
        setProducts(ps => ps.map(p => p.id === data.id ? updated : p))
        showToast(`${updated.name} actualizado`)
      }
    } catch (e) {
      console.error("updateProduct DB falló:", e)
      setProducts(ps => ps.map(p => p.id === data.id ? { ...p, ...data } : p))
      showToast(`ERROR: datos no guardados en disco â€” ${e.message}`, "warn")
    }
  }

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Â¿Eliminar "${name}" del inventario?`)) return
    try {
      await window.api.deleteProduct(id)
      setProducts(ps => ps.filter(p => p.id !== id))
      showToast(`"${name}" eliminado`)
    } catch (e) {
      console.error("deleteProduct DB falló:", e)
      setProducts(ps => ps.filter(p => p.id !== id))
      showToast(`ERROR: datos no guardados en disco â€” ${e.message}`, "warn")
    }
  }

  const handleCheckout = async (cart, total) => {
    const user = { id: currentUser.id, username: currentUser.username }
    try {
      const sale = await window.api.checkout(cart, total, user)
      setSales(ps => [...ps, sale])
      const updated = await window.api.getProducts()
      setProducts(updated)
      showToast(`Venta cobrada: ${money(total)}`, "ok")
      return sale
    } catch (e) {
      console.error("checkout DB falló:", e)
      const sale = { id: uid(), date: new Date().toISOString(), items: cart, total, userId: user.id, username: user.username }
      setSales(ps => [...ps, sale])
      setProducts(ps =>
        ps.map(p => {
          const line = cart.find(i => i.id === p.id)
          return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p
        })
      )
      showToast(`ERROR: venta hecha pero no guardada en disco â€” ${e.message}`, "warn")
      return sale
    }
  }

  const handleRestock = async (sku, qty) => {
    try {
      const updated = await window.api.updateProductStock(sku, qty)
      if (updated) {
        setProducts(ps => ps.map(p => p.id === updated.id ? updated : p))
        showToast(`+${qty} a "${updated.name}" (nuevo stock: ${updated.stock})`, "ok")
        return true
      }
    } catch (e) {
      console.error("restock DB falló:", e)
      const match = products.find(p => p.sku === sku)
      if (match) {
        const newStock = match.stock + qty
        setProducts(ps => ps.map(p => p.sku === sku ? { ...p, stock: newStock } : p))
        showToast(`ERROR: datos no guardados en disco â€” ${e.message}`, "warn")
        return true
      }
    }
    return false
  }

  const handleBackup = async () => {
    try {
      await window.api.backupDB()
      showToast("Base de datos exportada")
    } catch {
      showToast("Error al exportar", "warn")
    }
  }

  const handleRestore = async () => {
    try {
      await window.api.restoreDB()
      showToast("Base de datos restaurada â€” recargá la app")
    } catch {
      showToast("Error al restaurar", "warn")
    }
  }

  const handleVoidSale = async (sale) => {
    const itemNames = sale.items.map((i) => `${i.name} x${i.qty}`).join(", ")
    if (!window.confirm(`Â¿Anular esta venta de ${money(sale.total)}?\n\nProductos: ${itemNames}\n\nEl stock volverá a estar disponible.`)) return
    try {
      await window.api.voidSale(sale.id)
      setSales((ps) => ps.filter((s) => s.id !== sale.id))
      const updated = await window.api.getProducts()
      setProducts(updated)
      showToast("Venta anulada â€” stock devuelto")
    } catch (e) {
      showToast("Error al anular: " + e.message, "warn")
    }
  }

  const handleReset = () => {
    setShowResetModal(true)
  }

  const confirmReset = async (password) => {
    const user = await window.api.verifyPassword("admin", password).catch(() => null)
    if (!user) {
      showToast("Contraseña incorrecta", "warn")
      return false
    }
    try {
      await window.api.resetDB()
      await window.api.createUser({ username: "admin", password: "admin", role: "owner" })
      setProducts([])
      setSales([])
      let p = await window.api.getProducts()
      if (!p || p.length === 0) {
        for (const prod of SEED_PRODUCTS) {
          await window.api.createProduct(prod)
        }
        p = await window.api.getProducts()
      }
      setProducts(p || [])
      showToast("Sistema reiniciado. Usuario: admin / admin")
      return true
    } catch (e) {
      showToast("Error al reiniciar: " + e.message, "warn")
      return false
    }
  }

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} />
  }

  const tabs = ALL_TABS[currentUser.role] || ALL_TABS.cashier
  const isOwner = currentUser.role === "owner"

  if (loading) {
    return (
      <div className={`${dark ? "dark" : ""}`} style={{ background: "var(--paper)", minHeight: "100vh" }}>
        <div className="flex items-center justify-center" style={{ minHeight: "100vh" }}>
          <div style={{ color: "var(--ink)", fontFamily: "'IBM Plex Mono', monospace" }}>cargando caja...</div>
        </div>
      </div>
    )
  }

  return (
    <div className={dark ? "dark" : ""} style={{ background: "var(--paper)", minHeight: "100vh", color: "var(--ink)", fontFamily: "'Space Grotesk', sans-serif" }}>
      <header style={{ borderBottom: "2px solid var(--ink)" }} className="px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div>
            <div className="text-xl font-bold tracking-tight">Mostrador</div>
            <div className="mono text-xs" style={{ opacity: 0.6 }}>
              {currentUser.username}
              <span className="ml-2 px-1.5 py-0.5 rounded text-[10px]" style={{ background: "var(--header-bg)" }}>
                {currentUser.role === "owner" ? "dueño" : "cajero"}
              </span>
            </div>
          </div>
        </div>
        <nav className="flex items-center gap-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className="tab-btn flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium"
              style={{
                background: tab === id ? "var(--ink)" : "transparent",
                color: tab === id ? "var(--paper)" : "var(--ink)",
              }}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
          <div className="ml-2 flex items-center gap-1" style={{ borderLeft: "1px solid var(--border)", paddingLeft: 8 }}>
            <button onClick={() => setDark(!dark)} className="p-2 rounded-md hover:opacity-70" style={{ background: "var(--header-bg)" }} title={dark ? "Modo claro" : "Modo oscuro"}>
              {dark ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <button onClick={handleLogout} className="p-2 rounded-md hover:opacity-70 text-xs font-medium" style={{ background: "var(--header-bg)" }} title="Cerrar sesión">
              Salir
            </button>
            {isOwner && (
              <>
                <button onClick={handleBackup} className="p-2 rounded-md hover:opacity-70" style={{ background: "var(--header-bg)" }} title="Exportar DB">
                  <Download size={15} />
                </button>
                <button onClick={handleRestore} className="p-2 rounded-md hover:opacity-70" style={{ background: "var(--header-bg)" }} title="Restaurar DB">
                  <Upload size={15} />
                </button>
                <button onClick={handleReset} className="p-2 rounded-md hover:opacity-70" style={{ background: "var(--amber-bg)" }} title="Reiniciar sistema (borrar todo)">
                  <Trash2 size={15} style={{ color: "var(--amber-text)" }} />
                </button>
              </>
            )}

          </div>
        </nav>
      </header>

      {toast && (
        <div
          className="fixed top-4 right-4 z-50 px-4 py-3 rounded-md shadow-lg flex items-center gap-2 text-sm font-medium"
          style={{
            background: toast.kind === "ok" ? "var(--success)" : "var(--amber-text)",
            color: "#FAF6EE",
          }}
        >
          <span>{toast.msg}</span>
        </div>
      )}

      {tab === "pos" && (
        <PosTab products={products} onCheckout={handleCheckout} showToast={showToast} />
      )}
      {tab === "restock" && (
        <RestockTab
          products={products}
          onRestock={handleRestock}
          onUnknown={(sku) => showToast(`Código ${sku} no está en el inventario todavía`, "warn")}
        />
      )}
      {tab === "inventory" && (
        <InventoryTab
          products={products}
          onCreateProduct={handleCreateProduct}
          onEditProduct={isOwner ? handleEditProduct : null}
          onDeleteProduct={isOwner ? handleDeleteProduct : null}
          showToast={showToast}
          readOnly={false}
        />
      )}
      {tab === "dashboard" && <DashboardTab products={products} sales={sales} isOwner={isOwner} currentUser={currentUser} onVoidSale={handleVoidSale} />}
      {tab === "cashreg" && isOwner && (
        <CashRegisterTab sales={sales} products={products} currentUser={currentUser} showToast={showToast} />
      )}
      {tab === "users" && isOwner && (
        <UserManagement currentUser={currentUser} showToast={showToast} />
      )}

      {dbStatus && (
        <div className="mono text-[10px] px-5 py-2 flex items-center gap-4" style={{ borderTop: "1px solid var(--border)", opacity: 0.4 }}>
          <span>DB: {dbStatus.dbInitialized ? "ok" : "no init"}</span>
          <span>archivo: {dbStatus.dbExists ? `${formatBytes(dbStatus.dbSize)}` : "no existe"}</span>
          <span>productos: {dbStatus.productCount}</span>
          <span>ventas: {dbStatus.saleCount}</span>
          {!dbStatus.dbExists && <span style={{ color: "#B44A2A", opacity: 1 }}>LA DB NO SE PERSISTE</span>}
        </div>
      )}

      {showResetModal && (
        <ResetModal
          onClose={() => setShowResetModal(false)}
          onConfirm={confirmReset}
        />
      )}
    </div>
  )
}

function ResetModal({ onClose, onConfirm }) {
  const [password, setPassword] = useState("")
  const [step, setStep] = useState("password")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleVerify = async () => {
    setLoading(true)
    setError("")
    const ok = await onConfirm(password)
    setLoading(false)
    if (ok) onClose()
    else setError("Contraseña incorrecta")
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: "rgba(35,36,35,0.4)" }}>
      <div style={{ background: "var(--paper)" }} className="rounded-lg p-5 w-full max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <span className="font-bold flex items-center gap-2">
            <AlertTriangle size={18} style={{ color: "var(--amber-text)" }} />
            Reiniciar sistema
          </span>
          <button onClick={onClose}><X size={18} /></button>
        </div>

        <div className="text-sm opacity-70 mb-4">
          Se borrarán <strong>todos</strong> los productos, ventas, sesiones de caja y usuarios.
        </div>

        <div className="space-y-2.5">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Contraseña del admin para confirmar"
            className="w-full px-3 py-2 rounded-md text-sm outline-none"
            style={{ background: "var(--card)", border: "1px solid var(--border-light)" }}
            autoFocus
            onKeyDown={(e) => { if (e.key === "Enter" && password) handleVerify() }}
          />
          {error && (
            <div className="text-xs px-3 py-2 rounded-md" style={{ background: "var(--amber-bg)", color: "var(--amber-text)" }}>
              {error}
            </div>
          )}
        </div>

        <div className="flex gap-2 mt-4">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-md font-semibold text-sm"
            style={{ background: "var(--header-bg)", color: "var(--ink)" }}
          >
            Cancelar
          </button>
          <button
            disabled={!password || loading}
            onClick={handleVerify}
            className="flex-1 py-2.5 rounded-md font-semibold text-sm"
            style={{
              background: password && !loading ? "var(--amber-text)" : "var(--border-light)",
              color: "var(--card)",
              cursor: password && !loading ? "pointer" : "not-allowed",
            }}
          >
            {loading ? "Borrando..." : "Borrar todo"}
          </button>
        </div>
      </div>
    </div>
  )
}
