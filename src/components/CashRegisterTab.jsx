import { useState, useEffect } from "react"
import { Wallet, Clock, Download, CheckCircle, XCircle, History, Trash2 } from "lucide-react"
import { money } from "../utils"




export default function CashRegisterTab({ sales, products, currentUser, showToast }) {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [actualTotal, setActualTotal] = useState("")
  const [closing, setClosing] = useState(false)

  const loadSessions = async () => {
    try {
      const s = await window.api.getSessions()
      setSessions(s || [])
    } catch (e) {
      console.error("Failed to load sessions", e)
      showToast("Error al cargar sesiones: " + e.message, "warn")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadSessions() }, [])

  const openSession = async () => {
    try {
      await window.api.createSession({ userId: currentUser.id })
      await loadSessions()
      showToast("Caja abierta")
    } catch (e) {
      console.error("openSession failed", e)
      showToast("Error al abrir caja: " + e.message, "warn")
    }
  }

  const closeSessionAction = async (sessionId, openedAt) => {
    const total = Number(actualTotal)
    if (isNaN(total) || total < 0) {
      showToast("Ingresá un total válido", "warn")
      return
    }
    setClosing(true)
    try {
      const sessionSales = sales.filter((s) => new Date(s.date) >= new Date(openedAt))
      const expected = sessionSales.reduce((sum, s) => sum + s.total, 0)
      await window.api.closeSession(sessionId, { expectedTotal: expected, actualTotal: total })
      await loadSessions()
      setActualTotal("")
      showToast("Cierre de caja registrado")
    } catch (e) {
      console.error("closeSession failed", e)
      showToast("Error al cerrar caja", "warn")
    } finally {
      setClosing(false)
    }
  }

  const openSessionItem = sessions.find((s) => !s.closedAt)
  const closedSessions = sessions.filter((s) => s.closedAt)

  const handleDeleteSession = async (sessionId) => {
    if (!window.confirm("¿Eliminar este cierre de caja del historial?")) return
    try {
      await window.api.deleteSession(sessionId)
      await loadSessions()
      showToast("Cierre eliminado")
    } catch (e) {
      showToast("Error al eliminar: " + e.message, "warn")
    }
  }

  if (loading) {
    return (
      <div className="p-5">
        <div className="mono text-sm opacity-50">cargando caja...</div>
      </div>
    )
  }

  return (
    <div className="p-5 max-w-2xl space-y-5">
      <div className="flex items-center gap-2 mb-2">
        <Wallet size={20} />
        <h2 className="font-bold text-lg">Cierre de caja</h2>
      </div>

      {openSessionItem ? (
        <div style={{ background: "var(--card)", border: "1px solid var(--border)" }} className="rounded-lg p-5">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle size={18} style={{ color: "var(--success)" }} />
            <span className="font-semibold">Caja abierta</span>
            <span className="mono text-xs opacity-50 ml-auto">
              desde {new Date(openSessionItem.openedAt).toLocaleString("es-AR")}
            </span>
          </div>

          <div className="mb-4 p-3 rounded-md" style={{ background: "var(--header-bg)" }}>
            <div className="text-sm opacity-60 mb-1">Ventas en esta caja</div>
            <div className="mono text-2xl font-bold">
              {money(sales.filter((s) => new Date(s.date) >= new Date(openSessionItem.openedAt)).reduce((sum, s) => sum + s.total, 0))}
            </div>
            <div className="mono text-xs opacity-50 mt-1">
              {sales.filter((s) => new Date(s.date) >= new Date(openSessionItem.openedAt)).length} tickets
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Total contado real ($)</label>
            <input
              type="number"
              value={actualTotal}
              onChange={(e) => setActualTotal(e.target.value)}
              placeholder="Ingresá el dinero contado"
              className="w-full px-3 py-2.5 rounded-md text-sm outline-none mono text-lg"
              style={{ background: "var(--paper)", border: "1px solid var(--border-light)" }}
              autoFocus
            />
            <button
              onClick={() => closeSessionAction(openSessionItem.id, openSessionItem.openedAt)}
              disabled={closing || !actualTotal}
              className="w-full py-2.5 rounded-md font-semibold text-sm"
              style={{
                background: closing || !actualTotal ? "var(--border-light)" : "var(--amber-text)",
                color: "var(--card)",
                cursor: closing || !actualTotal ? "not-allowed" : "pointer",
              }}
            >
              {closing ? "Cerrando..." : "Cerrar caja"}
            </button>
          </div>
        </div>
      ) : (
        <div style={{ background: "var(--card)", border: "1px solid var(--border)" }} className="rounded-lg p-5 text-center">
          <XCircle size={24} className="opacity-30 mx-auto mb-2" />
          <div className="text-sm opacity-60 mb-3">No hay una caja abierta</div>
          <button
            onClick={openSession}
            className="px-6 py-2.5 rounded-md font-semibold text-sm"
            style={{ background: "var(--ink)", color: "var(--paper)" }}
          >
            Abrir caja
          </button>
        </div>
      )}

      {closedSessions.length > 0 && (
        <div style={{ background: "var(--card)", border: "1px solid var(--border)" }} className="rounded-lg p-5">
          <div className="flex items-center gap-2 mb-3">
            <History size={16} className="opacity-50" />
            <span className="font-semibold">Historial de cierres</span>
          </div>
          <div className="space-y-2">
            {closedSessions.slice(0, 20).map((s) => {
              const diff = Number(s.difference)
              return (
                <div key={s.id} className="flex items-center justify-between text-sm py-2" style={{ borderBottom: "1px dashed var(--border)" }}>
                  <div>
                    <div className="mono text-xs opacity-50">{new Date(s.openedAt).toLocaleString("es-AR")}</div>
                    <div className="mono text-xs opacity-50">
                      {s.closedAt ? new Date(s.closedAt).toLocaleString("es-AR") : "—"}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="mono font-semibold">{money(Number(s.expectedTotal))}</div>
                      <div className="mono text-xs" style={{ color: diff === 0 ? "var(--success)" : diff > 0 ? "var(--amber-text)" : "#B44A2A" }}>
                        {diff === 0 ? "ok" : diff > 0 ? `+${money(diff)}` : money(diff)}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteSession(s.id)}
                      className="p-1.5 rounded-md hover:opacity-70"
                      style={{ background: "var(--amber-bg)" }}
                      title="Eliminar cierre"
                    >
                      <Trash2 size={12} style={{ color: "var(--amber-text)" }} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
