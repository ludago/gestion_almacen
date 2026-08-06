import { useState, useEffect, useRef } from "react"
import { Plus, Trash2, KeyRound, X, Shield, User } from "lucide-react"

const ROLE_LABELS = { owner: "Dueño", cashier: "Cajero" }

export default function UserManagement({ currentUser, showToast }) {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [showPassword, setShowPassword] = useState(null)

  const loadUsers = async () => {
    try {
      const u = await window.api.getUsers()
      setUsers(u || [])
    } catch (e) {
      console.error("Failed to load users", e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadUsers() }, [])

  const handleDelete = async (id, username) => {
    if (id === currentUser.id) {
      showToast("No podés eliminarte a vos mismo", "warn")
      return
    }
    if (!window.confirm(`Â¿Eliminar al usuario "${username}"?`)) return
    try {
      await window.api.deleteUser(id)
      setUsers(ps => ps.filter(u => u.id !== id))
      showToast(`Usuario "${username}" eliminado`)
    } catch {
      showToast("Error al eliminar usuario", "warn")
    }
  }

  const handleCreate = async (data) => {
    try {
      const created = await window.api.createUser(data)
      setUsers(ps => [...ps, created])
      setShowAdd(false)
      showToast(`Usuario "${created.username}" creado`)
    } catch {
      showToast("Error al crear usuario (el nombre puede estar duplicado)", "warn")
    }
  }

  const handleChangePassword = async (id, current, newPwd) => {
    try {
      const result = await window.api.changePassword(id, current, newPwd)
      if (result.success) {
        setShowPassword(null)
        showToast("Contraseña actualizada")
      } else {
        showToast(result.error || "Error al cambiar contraseña", "warn")
      }
    } catch {
      showToast("Error al cambiar contraseña", "warn")
    }
  }

  if (loading) {
    return (
      <div className="p-5">
        <div className="mono text-sm opacity-50">cargando usuarios...</div>
      </div>
    )
  }

  return (
    <div className="p-5 max-w-2xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-lg">Usuarios</h2>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium"
          style={{ background: "var(--ink)", color: "var(--paper)" }}
        >
          <Plus size={15} /> Nuevo usuario
        </button>
      </div>

      <div className="rounded-lg overflow-hidden" style={{ border: "1px solid var(--border)" }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ background: "var(--header-bg)" }} className="text-left">
              <th className="px-4 py-2.5 font-semibold">Usuario</th>
              <th className="px-4 py-2.5 font-semibold">Rol</th>
              <th className="px-4 py-2.5 font-semibold text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} style={{ borderTop: "1px solid var(--border)" }}>
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <User size={14} className="opacity-40" />
                    <span className="font-medium">{u.username}</span>
                    {u.id === currentUser.id && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: "var(--header-bg)", color: "var(--success)" }}>vos</span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-2.5">
                  <span className="flex items-center gap-1.5">
                    <Shield size={13} className="opacity-40" />
                    {ROLE_LABELS[u.role] || u.role}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => setShowPassword(u.id)}
                      className="p-1.5 rounded-md hover:opacity-70"
                      style={{ background: "var(--header-bg)" }}
                      title="Cambiar contraseña"
                    >
                      <KeyRound size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(u.id, u.username)}
                      className="p-1.5 rounded-md hover:opacity-70"
                      style={{ background: "var(--amber-bg)" }}
                      title="Eliminar"
                    >
                      <Trash2 size={14} style={{ color: "var(--amber-text)" }} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <AddUserModal
          onClose={() => setShowAdd(false)}
          onSave={handleCreate}
        />
      )}

      {showPassword && (
        <ChangePasswordModal
          userId={showPassword}
          onClose={() => setShowPassword(null)}
          onSave={handleChangePassword}
        />
      )}
    </div>
  )
}

function AddUserModal({ onClose, onSave }) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState("cashier")
  const nameRef = useRef(null)

  useEffect(() => { nameRef.current?.focus() }, [])

  const valid = username.trim() && password.length >= 3

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: "rgba(35,36,35,0.4)" }}>
      <div style={{ background: "var(--paper)" }} className="rounded-lg p-5 w-full max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <span className="font-bold">Nuevo usuario</span>
          <button onClick={onClose}><X size={18} /></button>
        </div>
        <div className="space-y-2.5">
          <input
            ref={nameRef}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Nombre de usuario"
            className="w-full px-3 py-2 rounded-md text-sm outline-none"
            style={{ background: "var(--card)", border: "1px solid var(--border-light)" }}
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Contraseña (mín. 3 caracteres)"
            className="w-full px-3 py-2 rounded-md text-sm outline-none"
            style={{ background: "var(--card)", border: "1px solid var(--border-light)" }}
          />
          <div>
            <label className="text-xs font-medium opacity-60 mb-1 block">Rol</label>
            <div className="flex gap-2">
              {[
                { value: "cashier", label: "Cajero" },
                { value: "owner", label: "Dueño" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setRole(opt.value)}
                  className="flex-1 py-2 rounded-md text-sm font-medium"
                  style={{
                    background: role === opt.value ? "var(--ink)" : "var(--card)",
                    color: role === opt.value ? "var(--paper)" : "var(--ink)",
                    border: role === opt.value ? "none" : "1px solid var(--border-light)",
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <button
          disabled={!valid}
          onClick={() => onSave({ username: username.trim(), password, role })}
          className="w-full mt-4 py-2.5 rounded-md font-semibold text-sm"
          style={{ background: valid ? "#2F6B4F" : "var(--border-light)", color: "var(--card)" }}
        >
          Crear usuario
        </button>
      </div>
    </div>
  )
}

function ChangePasswordModal({ userId, onClose, onSave }) {
  const [current, setCurrent] = useState("")
  const [newPwd, setNewPwd] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = () => {
    if (!current || !newPwd) { setError("Completá todos los campos"); return }
    if (newPwd.length < 3) { setError("La nueva contraseña debe tener al menos 3 caracteres"); return }
    if (newPwd !== confirm) { setError("Las contraseñas nuevas no coinciden"); return }
    setError("")
    onSave(userId, current, newPwd)
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: "rgba(35,36,35,0.4)" }}>
      <div style={{ background: "var(--paper)" }} className="rounded-lg p-5 w-full max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <span className="font-bold">Cambiar contraseña</span>
          <button onClick={onClose}><X size={18} /></button>
        </div>
        <div className="space-y-2.5">
          <input
            type="password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            placeholder="Contraseña actual"
            className="w-full px-3 py-2 rounded-md text-sm outline-none"
            style={{ background: "var(--card)", border: "1px solid var(--border-light)" }}
            autoFocus
          />
          <input
            type="password"
            value={newPwd}
            onChange={(e) => setNewPwd(e.target.value)}
            placeholder="Nueva contraseña"
            className="w-full px-3 py-2 rounded-md text-sm outline-none"
            style={{ background: "var(--card)", border: "1px solid var(--border-light)" }}
          />
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Confirmar nueva contraseña"
            className="w-full px-3 py-2 rounded-md text-sm outline-none"
            style={{ background: "var(--card)", border: "1px solid var(--border-light)" }}
          />
          {error && (
            <div className="text-xs px-3 py-2 rounded-md" style={{ background: "var(--amber-bg)", color: "var(--amber-text)" }}>
              {error}
            </div>
          )}
        </div>
        <button
          onClick={handleSubmit}
          className="w-full mt-4 py-2.5 rounded-md font-semibold text-sm"
          style={{ background: "var(--ink)", color: "var(--paper)" }}
        >
          Guardar contraseña
        </button>
      </div>
    </div>
  )
}
