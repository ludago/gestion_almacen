import { useState } from "react"
import { TrendingUp, Package, AlertTriangle, Download, User, Ban } from "lucide-react"
import StatCard from "./StatCard"
import { money } from "../utils"
import { exportSalesToExcel } from "../exports"

export default function DashboardTab({ products, sales, isOwner, currentUser, onVoidSale }) {
  const [filterUser, setFilterUser] = useState("")
  const lowStock = products ? products.filter((p) => p.stock <= p.minStock) : []
  const today = new Date().toDateString()

  const filteredSales = filterUser
    ? sales.filter((s) => s.userId === filterUser)
    : sales

  const salesToday = filteredSales.filter((s) => new Date(s.date).toDateString() === today)
  const totalToday = salesToday.reduce((s, x) => s + x.total, 0)
  const totalStockValue = products ? products.reduce((s, p) => s + p.cost * p.stock, 0) : 0

  const uniqueSellers = [...new Set(sales.map((s) => s.username).filter(Boolean))]

  return (
    <div className="p-5 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isOwner && uniqueSellers.length > 0 && (
            <select
              value={filterUser}
              onChange={(e) => setFilterUser(e.target.value)}
              className="px-3 py-2 rounded-md text-sm outline-none"
              style={{ background: "var(--card)", border: "1px solid var(--border-light)", color: "var(--ink)" }}
            >
              <option value="">Todos los usuarios</option>
              {uniqueSellers.map((name) => (
                <option key={name} value={sales.find((s) => s.username === name)?.userId || ""}>
                  {name}
                </option>
              ))}
            </select>
          )}
        </div>
        <button
          onClick={() => exportSalesToExcel(filteredSales)}
          disabled={!filteredSales.length}
          className="flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium"
          style={{
            background: filteredSales.length ? "var(--ink)" : "#D9CFB8",
            color: "var(--paper)",
            cursor: filteredSales.length ? "pointer" : "not-allowed",
          }}
        >
          <Download size={14} /> Exportar ventas
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard
          label="Ventas de hoy"
          value={money(totalToday)}
          sub={`${salesToday.length} tickets${filterUser ? " (filtrado)" : ""}`}
          icon={TrendingUp}
          color="var(--success)"
        />
        <StatCard
          label="Valor en stock (costo)"
          value={money(totalStockValue)}
          sub={`${products.length} productos`}
          icon={Package}
          color="var(--ink)"
        />
        <StatCard
          label="Alertas de stock bajo"
          value={lowStock.length}
          sub="productos por reponer"
          icon={AlertTriangle}
          color="var(--amber-text)"
        />
      </div>

      <div style={{ background: "var(--card)", border: "1px solid var(--border)" }} className="rounded-lg p-4">
        <div className="font-semibold mb-3 flex items-center gap-2">
          <AlertTriangle size={16} style={{ color: "var(--amber-text)" }} /> Reponer pronto
        </div>
        {!lowStock.length && <div className="text-sm opacity-50">Sin alertas de stock por ahora.</div>}
        <div className="space-y-1.5">
          {lowStock.map((p) => (
            <div key={p.id} className="flex justify-between items-center text-sm py-1.5" style={{ borderBottom: "1px dashed var(--border)" }}>
              <span>{p.name}</span>
              <span className="mono opacity-70">
                quedan {p.stock} · mínimo {p.minStock}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: "var(--card)", border: "1px solid var(--border)" }} className="rounded-lg p-4">
        <div className="font-semibold mb-3">Últimas ventas{filterUser ? ` — ${uniqueSellers.find((n) => sales.find((s) => s.username === n)?.userId === filterUser) || ""}` : ""}</div>
        {!filteredSales.length && <div className="text-sm opacity-50">Sin ventas{filterUser ? " para este usuario" : ""}.</div>}
        <div className="space-y-1.5">
          {[...filteredSales].reverse().slice(0, 15).map((s) => {
            const canVoid = isOwner || (currentUser && s.userId === currentUser.id)
            return (
              <div key={s.id} className="flex justify-between items-center text-sm py-1.5" style={{ borderBottom: "1px dashed var(--border)" }}>
                <div className="flex items-center gap-2">
                  <span className="opacity-70">
                    {new Date(s.date).toLocaleString("es-AR")} · {s.items.length} ítem(s)
                  </span>
                  {s.username && (
                    <span className="flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded" style={{ background: "var(--header-bg)", color: "var(--ink)" }}>
                      <User size={10} /> {s.username}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="mono font-semibold">{money(s.total)}</span>
                  {canVoid && (
                    <button
                      onClick={() => onVoidSale(s)}
                      className="p-1 rounded hover:opacity-70"
                      style={{ background: "var(--amber-bg)" }}
                      title="Anular venta (devuelve stock)"
                    >
                      <Ban size={12} style={{ color: "var(--amber-text)" }} />
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
