export default function StatCard({ label, value, sub, icon: Icon, color }) {
  return (
    <div style={{ background: "var(--card)", border: "1px solid var(--border)" }} className="rounded-lg p-4">
      <div className="flex items-center gap-2 mb-2 text-xs font-medium opacity-60">
        <Icon size={14} style={{ color }} /> {label}
      </div>
      <div className="mono text-2xl font-bold mb-0.5">{value}</div>
      <div className="text-xs opacity-50">{sub}</div>
    </div>
  )
}
