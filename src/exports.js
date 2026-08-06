import * as XLSX from "xlsx"
import { jsPDF } from "jspdf"
import "jspdf-autotable"
import { money } from "./utils"

export function exportSalesToExcel(sales) {
  const data = sales.map((s) => ({
    Fecha: new Date(s.date).toLocaleString("es-AR"),
    "Vendedor": s.username || "—",
    Items: s.items.map((i) => `${i.name} x${i.qty}`).join(", "),
    Total: s.total,
  }))
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(data)
  XLSX.utils.book_append_sheet(wb, ws, "Ventas")
  XLSX.writeFile(wb, `ventas_${new Date().toISOString().slice(0, 10)}.xlsx`)
}

export function exportInventoryToExcel(products) {
  const data = products.map((p) => ({
    Nombre: p.name,
    SKU: p.sku,
    Categoría: p.category,
    Costo: p.cost,
    Precio: p.price,
    Stock: p.stock,
    "Stock mínimo": p.minStock,
  }))
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(data)
  XLSX.utils.book_append_sheet(wb, ws, "Inventario")
  XLSX.writeFile(wb, `inventario_${new Date().toISOString().slice(0, 10)}.xlsx`)
}

export function exportSessionToPDF(session, sales, products) {
  const doc = new jsPDF()
  const pageW = doc.internal.pageSize.getWidth()

  doc.setFont("helvetica", "bold")
  doc.setFontSize(16)
  doc.text("Cierre de caja", pageW / 2, 20, { align: "center" })

  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text(`Apertura: ${new Date(session.openedAt).toLocaleString("es-AR")}`, 14, 32)
  doc.text(`Cierre: ${session.closedAt ? new Date(session.closedAt).toLocaleString("es-AR") : "—"}`, 14, 39)

  const sessionSales = sales.filter(
    (s) => new Date(s.date) >= new Date(session.openedAt) && (!session.closedAt || new Date(s.date) <= new Date(session.closedAt))
  )

  doc.text(`Tickets en este cierre: ${sessionSales.length}`, 14, 48)

  doc.setFont("helvetica", "bold")
  doc.setFontSize(14)
  doc.text(`Total esperado: ${money(Number(session.expectedTotal))}`, 14, 58)
  doc.text(`Total contado: ${money(Number(session.actualTotal))}`, 14, 66)
  const diff = Number(session.difference)
  doc.setTextColor(diff === 0 ? "#2F6B4F" : "#B4772A")
  doc.text(`Diferencia: ${diff >= 0 ? "+" : ""}${money(diff)}`, 14, 74)
  doc.setTextColor(0)

  if (sessionSales.length > 0) {
    doc.setFontSize(10)
    doc.setFont("helvetica", "bold")
    doc.text("Detalle de ventas", 14, 86)
    doc.autoTable({
      startY: 90,
      head: [["Fecha", "Vendedor", "Items", "Total"]],
      body: sessionSales.map((s) => [
        new Date(s.date).toLocaleString("es-AR"),
        s.username || "—",
        s.items.map((i) => `${i.name} x${i.qty}`).join(", "),
        `$${Number(s.total).toFixed(2)}`,
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [35, 35, 35] },
    })
  }

  doc.save(`cierre_caja_${new Date(session.openedAt).toISOString().slice(0, 10)}.pdf`)
}
