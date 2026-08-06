import { useState, useMemo, useRef, useEffect, useCallback } from "react"
import { Search, ScanLine, Receipt, Plus, Minus } from "lucide-react"
import { money } from "../utils"

export default function PosTab({ products, onCheckout, showToast }) {
  const [cart, setCart] = useState([])
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("")
  const scanInputRef = useRef(null)

  const categories = useMemo(() => {
    const cats = new Set(products.map((p) => p.category).filter(Boolean))
    return ["", ...Array.from(cats).sort()]
  }, [products])

  const filtered = useMemo(() => {
    let list = products
    const q = search.trim().toLowerCase()
    if (q) list = list.filter((p) => p.name.toLowerCase().includes(q) || p.sku.includes(q))
    if (category) list = list.filter((p) => p.category === category)
    return list
  }, [products, search, category])

  const addToCart = (product) => {
    if (product.stock <= 0) {
      showToast(`Sin stock de ${product.name}`, "warn")
      return
    }
    setCart((c) => {
      const existing = c.find((i) => i.id === product.id)
      if (existing) {
        if (existing.qty >= product.stock) {
          showToast("No hay más stock disponible", "warn")
          return c
        }
        return c.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i))
      }
      return [...c, { id: product.id, name: product.name, price: product.price, qty: 1 }]
    })
  }

  const changeQty = (id, delta) => {
    const product = products.find((p) => p.id === id)
    setCart((c) =>
      c
        .map((i) => {
          if (i.id !== id) return i
          const next = i.qty + delta
          if (product && next > product.stock) {
            showToast("No hay más stock disponible", "warn")
            return i
          }
          return { ...i, qty: next }
        })
        .filter((i) => i.qty > 0)
    )
  }

  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0)

  const handleSearchKeyDown = (e) => {
    if (e.key !== "Enter") return
    const code = search.trim()
    if (!code) return
    const match = products.find((p) => p.sku === code)
    if (match) {
      addToCart(match)
      showToast(`Escaneado: ${match.name}`, "ok")
      setSearch("")
    }
  }

  const checkout = useCallback(async () => {
    if (!cart.length) return
    const sale = await onCheckout(cart, cartTotal)
    if (sale) setCart([])
  }, [cart, cartTotal, onCheckout])

  useEffect(() => { scanInputRef.current?.focus() }, [cart])

  useEffect(() => {
    const handler = (e) => { if (e.key === "F12") { e.preventDefault(); checkout() } }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [checkout])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-0" style={{ minHeight: "calc(100vh - 73px)" }}>
      <div className="p-5">
        <div className="relative mb-3">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
          <input
            ref={scanInputRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Buscar producto, o escaneá un código..."
            className="w-full pl-9 pr-16 py-2.5 rounded-md text-sm outline-none"
            style={{ background: "var(--card)", border: "1px solid var(--border-light)" }}
          />
          <span
            className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded"
            style={{ background: "var(--header-bg)", color: "var(--success)" }}
          >
            <ScanLine size={12} /> listo
          </span>
        </div>

        {categories.length > 1 && (
          <div className="flex gap-1.5 mb-3 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat || "todas"}
                onClick={() => setCategory(category === cat ? "" : cat)}
                className="px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap"
                style={{
                  background: (cat ? category === cat : !category) ? "var(--ink)" : "var(--header-bg)",
                  color: (cat ? category === cat : !category) ? "var(--paper)" : "var(--ink)",
                }}
              >
                {cat || "Todas"}
              </button>
            ))}
          </div>
        )}

        <div className="grid gap-2.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))" }}>
          {filtered.map((p) => (
            <button
              key={p.id}
              onClick={() => addToCart(p)}
              className="text-left p-3 rounded-lg"
              style={{
                background: p.stock <= 0 ? "var(--border)" : "var(--card)",
                border: `1px solid ${p.stock <= p.minStock ? "var(--amber-text)" : "var(--border)"}`,
                opacity: p.stock <= 0 ? 0.5 : 1,
                cursor: p.stock <= 0 ? "not-allowed" : "pointer",
              }}
            >
              <div className="text-sm font-semibold leading-tight mb-1">{p.name}</div>
              <div className="mono text-xs opacity-50 mb-2">{p.sku}</div>
              <div className="flex items-end justify-between">
                <span className="mono text-base font-semibold">{money(p.price)}</span>
                <span className="mono text-[11px] opacity-60">stock {p.stock}</span>
              </div>
            </button>
          ))}
        </div>
        {!filtered.length && <div className="opacity-50 text-sm mt-8 text-center">Sin resultados para "{search}"</div>}
      </div>

      <div style={{ background: "var(--card)", borderLeft: "2px solid var(--ink)" }} className="p-5 flex flex-col">
        <div className="flex items-center gap-2 mb-4">
          <Receipt size={18} />
          <span className="font-bold">Ticket actual</span>
          <span className="mono text-[10px] opacity-40 ml-auto">F12 para cobrar</span>
        </div>
        <div className="flex-1 overflow-y-auto space-y-2 mb-4">
          {!cart.length && <div className="opacity-40 text-sm mt-6 text-center">Tocá un producto para agregarlo</div>}
          {cart.map((i) => (
            <div key={i.id} className="flex items-center justify-between gap-2 pb-2" style={{ borderBottom: "1px dashed var(--border)" }}>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{i.name}</div>
                <div className="mono text-xs opacity-50">{money(i.price)} c/u</div>
              </div>
              <div className="flex items-center gap-1.5">
                <button onClick={() => changeQty(i.id, -1)} className="w-6 h-6 rounded flex items-center justify-center" style={{ background: "var(--header-bg)" }}>
                  <Minus size={12} />
                </button>
                <span className="mono text-sm w-5 text-center">{i.qty}</span>
                <button onClick={() => changeQty(i.id, 1)} className="w-6 h-6 rounded flex items-center justify-center" style={{ background: "var(--header-bg)" }}>
                  <Plus size={12} />
                </button>
              </div>
              <span className="mono text-sm font-semibold w-16 text-right">{money(i.price * i.qty)}</span>
            </div>
          ))}
        </div>
        <div className="pt-3" style={{ borderTop: "2px solid var(--ink)" }}>
          <div className="flex justify-between items-center mb-3">
            <span className="font-bold">Total</span>
            <span className="mono text-2xl font-bold">{money(cartTotal)}</span>
          </div>
          <button
            onClick={checkout}
            disabled={!cart.length}
            className="w-full py-3 rounded-md font-semibold text-sm"
            style={{
              background: cart.length ? "var(--success)" : "var(--border-light)",
              color: "var(--card)",
              cursor: cart.length ? "pointer" : "not-allowed",
            }}
          >
            Cobrar {cart.length ? money(cartTotal) : ""}
          </button>
        </div>
      </div>
    </div>
  )
}
