export const uid = () => Math.random().toString(36).slice(2, 10)

export const money = (n) =>
  `$${Number(n).toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
