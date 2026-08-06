import { useState, useRef, useEffect } from "react"
import { X } from "lucide-react"

export default function EditProductModal({ product, onClose, onSave }) {
  const [form, setForm] = useState({
    name: product.name || "",
    sku: product.sku || "",
    category: product.category || "",
    price: String(product.price || ""),
    cost: String(product.cost || ""),
    stock: String(product.stock || ""),
    minStock: String(product.minStock || ""),
  })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const nameRef = useRef(null)

  useEffect(() => { nameRef.current?.focus() }, [])

  const valid = form.name && form.sku && form.price

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: "rgba(35,36,35,0.4)" }}>
      <div style={{ background: "var(--paper)" }} className="rounded-lg p-5 w-full max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <span className="font-bold">Editar producto</span>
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
            <input
              placeholder="Código SKU"
              value={form.sku}
              onChange={set("sku")}
              className="w-full px-3 py-2 rounded-md text-sm outline-none mono"
              style={{ background: "var(--card)", border: "1px solid var(--border-light)" }}
            />
            <input
              placeholder="Categoría"
              value={form.category}
              onChange={set("category")}
              className="px-3 py-2 rounded-md text-sm outline-none"
              style={{ background: "var(--card)", border: "1px solid var(--border-light)" }}
            />
          </div>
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
              placeholder="Stock actual"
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
              id: product.id,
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
          Guardar cambios
        </button>
      </div>
    </div>
  )
}
