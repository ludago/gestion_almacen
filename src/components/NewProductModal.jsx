import { useState, useRef, useEffect } from "react"
import { X, ScanLine } from "lucide-react"

export default function NewProductModal({ onClose, onSave, products }) {
  const [form, setForm] = useState({
    name: "", sku: "", category: "", price: "", cost: "", stock: "", minStock: "5"
  })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const skuRef = useRef(null)
  const nameRef = useRef(null)

  useEffect(() => { skuRef.current?.focus() }, [])

  const duplicate = form.sku.trim() ? products?.find((p) => p.sku === form.sku.trim()) : null

  const handleSkuKeyDown = (e) => {
    if (e.key === "Enter" && form.sku.trim()) {
      e.preventDefault()
      nameRef.current?.focus()
    }
  }

  const valid = form.name && form.sku && form.price && !duplicate

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: "rgba(35,36,35,0.4)" }}>
      <div style={{ background: "var(--paper)" }} className="rounded-lg p-5 w-full max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <span className="font-bold">Nuevo producto</span>
          <button onClick={onClose}><X size={18} /></button>
        </div>
        <div className="space-y-2.5">
          <input
            ref={nameRef}
            placeholder="Nombre"
            value={form.name}
            onChange={set("name")}
            className="w-full px-3 py-2 rounded-md text-sm outline-none"
            style={{ background: "var(--card)", border: "1px solid var(--border-light)" }}
          />
          <div className="grid grid-cols-2 gap-2.5">
            <div className="relative">
              <input
                ref={skuRef}
                placeholder="Escaneá o tipeá el código"
                value={form.sku}
                onChange={set("sku")}
                onKeyDown={handleSkuKeyDown}
                className="w-full px-3 py-2 pr-14 rounded-md text-sm outline-none mono"
                style={{ background: "var(--card)", border: "1px solid var(--border-light)" }}
              />
              <span
                className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded"
                style={{ background: "var(--header-bg)", color: "var(--success)" }}
              >
                <ScanLine size={11} /> listo
              </span>
            </div>
            <input
              placeholder="Categoría"
              value={form.category}
              onChange={set("category")}
              className="px-3 py-2 rounded-md text-sm outline-none"
              style={{ background: "var(--card)", border: "1px solid var(--border-light)" }}
            />
          </div>
          {duplicate && (
            <div className="text-xs px-3 py-2 rounded-md" style={{ background: "var(--amber-bg)", color: "var(--amber-text)" }}>
              Ese código ya es "{duplicate.name}" â€” está en el inventario.
            </div>
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <input
              placeholder="Costo"
              type="number"
              value={form.cost}
              onChange={set("cost")}
              className="px-3 py-2 rounded-md text-sm outline-none mono"
              style={{ background: "var(--card)", border: "1px solid var(--border-light)" }}
            />
            <input
              placeholder="Precio venta"
              type="number"
              value={form.price}
              onChange={set("price")}
              className="px-3 py-2 rounded-md text-sm outline-none mono"
              style={{ background: "var(--card)", border: "1px solid var(--border-light)" }}
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <input
              placeholder="Stock inicial"
              type="number"
              value={form.stock}
              onChange={set("stock")}
              className="px-3 py-2 rounded-md text-sm outline-none mono"
              style={{ background: "var(--card)", border: "1px solid var(--border-light)" }}
            />
            <input
              placeholder="Stock mínimo"
              type="number"
              value={form.minStock}
              onChange={set("minStock")}
              className="px-3 py-2 rounded-md text-sm outline-none mono"
              style={{ background: "var(--card)", border: "1px solid var(--border-light)" }}
            />
          </div>
        </div>
        <button
          disabled={!valid}
          onClick={() =>
            onSave({
              name: form.name,
              sku: form.sku,
              category: form.category || "General",
              price: Number(form.price) || 0,
              cost: Number(form.cost) || 0,
              stock: Number(form.stock) || 0,
              minStock: Number(form.minStock) || 0,
            })
          }
          className="w-full mt-4 py-2.5 rounded-md font-semibold text-sm"
          style={{ background: valid ? "var(--success)" : "var(--border-light)", color: "var(--card)" }}
        >
          Guardar producto
        </button>
      </div>
    </div>
  )
}
