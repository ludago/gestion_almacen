import { useState, useMemo } from "react"
import { Search, Plus, Trash2, Pencil, Download, ArrowUpDown } from "lucide-react"
import NewProductModal from "./NewProductModal"
import EditProductModal from "./EditProductModal"
import { money } from "../utils"
import { exportInventoryToExcel } from "../exports"

const SORTABLE = ["name", "price", "stock", "cost"]

export default function InventoryTab({ products, onCreateProduct, onEditProduct, onDeleteProduct, showToast, readOnly }) {
  const [search, setSearch] = useState("")
  const [showNewProduct, setShowNewProduct] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [sortKey, setSortKey] = useState("name")
  const [sortDir, setSortDir] = useState(1)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    let list = q ? products.filter((p) => p.name.toLowerCase().includes(q) || p.sku.includes(q)) : [...products]
    list.sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey]
      if (typeof av === "string") return sortDir * av.localeCompare(bv)
      return sortDir * ((av || 0) - (bv || 0))
    })
    return list
  }, [products, search, sortKey, sortDir])

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => -d)
    else { setSortKey(key); setSortDir(1) }
  }

  const SortIcon = ({ col }) => (
    <ArrowUpDown
      size={11}
      className="inline ml-0.5"
      style={{ opacity: sortKey === col ? 1 : 0.3, transform: sortKey === col && sortDir === -1 ? "rotate(180deg)" : "" }}
    />
  )

  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar producto..."
            className="w-full pl-9 pr-3 py-2 rounded-md text-sm outline-none"
            style={{ background: "var(--card)", border: "1px solid var(--border-light)" }}
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => exportInventoryToExcel(products)}
            disabled={!products.length}
            className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium"
            style={{
              background: products.length ? "var(--header-bg)" : "var(--border)",
              color: "var(--ink)",
              cursor: products.length ? "pointer" : "not-allowed",
              opacity: products.length ? 1 : 0.5,
            }}
          >
            <Download size={14} /> Exportar
          </button>
          {!readOnly && (
            <button
              onClick={() => setShowNewProduct(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium"
              style={{ background: "var(--ink)", color: "var(--paper)" }}
            >
              <Plus size={15} /> Nuevo producto
            </button>
          )}
        </div>
      </div>

      <div className="rounded-lg overflow-hidden" style={{ border: "1px solid var(--border)" }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ background: "var(--header-bg)" }} className="text-left">
              <th className="px-4 py-2.5 font-semibold cursor-pointer select-none" onClick={() => toggleSort("name")}>
                Producto <SortIcon col="name" />
              </th>
              <th className="px-4 py-2.5 font-semibold mono text-xs">SKU</th>
              <th className="px-4 py-2.5 font-semibold">Categoría</th>
              <th className="px-4 py-2.5 font-semibold text-right cursor-pointer select-none" onClick={() => toggleSort("cost")}>
                Costo <SortIcon col="cost" />
              </th>
              <th className="px-4 py-2.5 font-semibold text-right cursor-pointer select-none" onClick={() => toggleSort("price")}>
                Precio <SortIcon col="price" />
              </th>
              <th className="px-4 py-2.5 font-semibold text-right cursor-pointer select-none" onClick={() => toggleSort("stock")}>
                Stock <SortIcon col="stock" />
              </th>
              {!readOnly && <th className="px-4 py-2.5 font-semibold text-center">Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} style={{ borderTop: "1px solid var(--border)" }}>
                <td className="px-4 py-2.5 font-medium">{p.name}</td>
                <td className="px-4 py-2.5 mono text-xs opacity-60">{p.sku}</td>
                <td className="px-4 py-2.5 opacity-70">{p.category}</td>
                <td className="px-4 py-2.5 mono text-right opacity-70">{money(p.cost)}</td>
                <td className="px-4 py-2.5 mono text-right font-semibold">{money(p.price)}</td>
                <td className="px-4 py-2.5 mono text-right">
                  <span
                    className="px-2 py-0.5 rounded"
                    style={{
                      background: p.stock <= p.minStock ? "var(--amber-bg)" : "var(--header-bg)",
                      color: p.stock <= p.minStock ? "var(--amber-text)" : "var(--success)",
                    }}
                  >
                    {p.stock}
                  </span>
                </td>
                {!readOnly && (
                  <td className="px-4 py-2.5 text-center">
                    <div className="flex items-center justify-center gap-1">
                      {onEditProduct && (
                        <button
                          onClick={() => setEditingProduct(p)}
                          className="p-1.5 rounded-md hover:opacity-70"
                          style={{ background: "var(--header-bg)" }}
                          title="Editar"
                        >
                          <Pencil size={13} />
                        </button>
                      )}
                      {onDeleteProduct && (
                        <button
                          onClick={() => onDeleteProduct(p.id, p.name)}
                          className="p-1.5 rounded-md hover:opacity-70"
                          style={{ background: "var(--amber-bg)" }}
                          title="Eliminar"
                        >
                          <Trash2 size={13} style={{ color: "var(--amber-text)" }} />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showNewProduct && (
        <NewProductModal
          products={products}
          onClose={() => setShowNewProduct(false)}
          onSave={(p) => {
            onCreateProduct(p)
            setShowNewProduct(false)
          }}
        />
      )}

      {editingProduct && (
        <EditProductModal
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSave={async (data) => {
            await onEditProduct(data)
            setEditingProduct(null)
          }}
        />
      )}
    </div>
  )
}
