import { useState } from "react"
import { Store, AlertTriangle } from "lucide-react"

export default function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!username.trim() || !password) return
    setLoading(true)
    setError("")
    try {
      const user = await window.api.verifyPassword(username.trim(), password)
      if (user) {
        onLogin(user)
      } else {
        setError("Usuario o contraseña incorrectos")
      }
    } catch {
      setError("Error al conectar con la base de datos")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ background: "var(--paper)", minHeight: "100vh" }} className="flex items-center justify-center p-4">
      <div style={{ background: "var(--card)", border: "1px solid var(--border)" }} className="rounded-lg p-8 w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <div style={{ background: "var(--ink)" }} className="w-12 h-12 rounded-xl flex items-center justify-center">
              <Store size={24} color="var(--paper)" />
            </div>
          </div>
          <div className="text-2xl font-bold tracking-tight" style={{ color: "var(--ink)" }}>Mostrador</div>
          <div className="mono text-xs opacity-60 mt-1">almacén · drugstore</div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Usuario"
            autoFocus
            className="w-full px-3 py-2.5 rounded-md text-sm outline-none"
            style={{ background: "var(--paper)", border: "1px solid var(--border-light)", color: "var(--ink)" }}
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Contraseña"
            className="w-full px-3 py-2.5 rounded-md text-sm outline-none"
            style={{ background: "var(--paper)", border: "1px solid var(--border-light)", color: "var(--ink)" }}
          />

          {error && (
            <div className="flex items-center gap-2 text-sm px-3 py-2 rounded-md" style={{ background: "var(--amber-bg)", color: "var(--amber-text)" }}>
              <AlertTriangle size={14} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !username.trim() || !password}
            className="w-full py-2.5 rounded-md font-semibold text-sm"
            style={{
              background: loading ? "var(--border-light)" : "var(--ink)",
              color: "var(--paper)",
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <p className="text-[11px] opacity-40 text-center mt-4">
          Usuario por defecto: admin / admin
        </p>
      </div>
    </div>
  )
}
