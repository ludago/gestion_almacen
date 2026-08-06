"""
Generate PDF documentation for Gestión Almacén using reportlab.
"""
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm, mm
from reportlab.lib.colors import HexColor, black, white
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, Image
from reportlab.lib.enums import TA_CENTER, TA_LEFT

OUTPUT_DIR = r"C:\Users\User\Documents\Gestion_Almacen_Presentacion"
PDF_PATH = os.path.join(OUTPUT_DIR, "Gestion_Almacen_Manual.pdf")

# Colors
BG_DARK = HexColor("#232323")
ACCENT = HexColor("#D4A017")
BG_LIGHT = HexColor("#FAF6EE")
TEXT_DARK = HexColor("#232323")

# Styles
styles = getSampleStyleSheet()

style_title = ParagraphStyle(
    'CustomTitle', parent=styles['Title'],
    fontSize=28, textColor=BG_DARK, spaceAfter=20,
    fontName='Helvetica-Bold'
)
style_subtitle = ParagraphStyle(
    'CustomSubtitle', parent=styles['Heading2'],
    fontSize=18, textColor=ACCENT, spaceAfter=12,
    fontName='Helvetica-Bold'
)
style_heading = ParagraphStyle(
    'CustomHeading', parent=styles['Heading2'],
    fontSize=16, textColor=BG_DARK, spaceBefore=20, spaceAfter=10,
    fontName='Helvetica-Bold'
)
style_body = ParagraphStyle(
    'CustomBody', parent=styles['Normal'],
    fontSize=11, textColor=TEXT_DARK, spaceAfter=8,
    leading=16
)
style_small = ParagraphStyle(
    'CustomSmall', parent=styles['Normal'],
    fontSize=9, textColor=HexColor("#666666"), spaceAfter=4,
    leading=13
)
style_bullet = ParagraphStyle(
    'CustomBullet', parent=style_body,
    leftIndent=20, bulletIndent=10, spaceAfter=4
)

doc = SimpleDocTemplate(
    PDF_PATH,
    pagesize=A4,
    rightMargin=2*cm,
    leftMargin=2*cm,
    topMargin=2*cm,
    bottomMargin=2*cm
)

story = []

# =========== COVER PAGE ===========
story.append(Spacer(1, 4*cm))
story.append(Paragraph("Sistema de Gestión para Almacén", style_title))
story.append(Paragraph("Mostrador — Punto de Venta", style_subtitle))
story.append(Spacer(1, 1*cm))
story.append(Paragraph("Versión 1.0.0 — Julio 2026", style_body))
story.append(Spacer(1, 0.5*cm))
story.append(Paragraph("React + Electron + SQLite  |  .exe Portable", style_small))
story.append(Spacer(1, 2*cm))
story.append(Paragraph("<b>Desarrollado por:</b> Luis Daniel Gomez", style_body))
story.append(Paragraph("<b>Email:</b> bytefix.tucuman@gmail.com", style_body))
story.append(PageBreak())

# =========== TABLE OF CONTENTS ===========
story.append(Paragraph("Índice", style_title))
toc_items = [
    "1. Descripción general",
    "2. Instalación y primer inicio",
    "3. Pantalla de Login",
    "4. Punto de Venta (POS)",
    "5. Reponer Stock",
    "6. Gestión de Inventario",
    "7. Panel de Control (Dashboard)",
    "8. Cierre de Caja",
    "9. Gestión de Usuarios",
    "10. Seguridad y Permisos",
    "11. Backup y Restore",
    "12. Reiniciar el Sistema",
    "13. Lector de Código de Barras",
    "14. Atajos de Teclado",
    "15. Tecnologías Utilizadas",
]
for item in toc_items:
    story.append(Paragraph(item, style_body))
story.append(PageBreak())

# =========== 1. DESCRIPCIÓN GENERAL ===========
story.append(Paragraph("1. Descripción General", style_heading))
story.append(Paragraph(
    "Gestión Almacén es un sistema POS (Punto de Venta) de escritorio diseñado para almacenes y drugstores. "
    "Permite gestionar ventas, inventario, cierre de caja y usuarios de forma rápida y segura.",
    style_body
))
story.append(Paragraph(
    "El sistema se distribuye como un archivo <b>.exe portable</b> que no requiere instalación. "
    "Se ejecuta directamente en cualquier PC con Windows.",
    style_body
))
story.append(Spacer(1, 0.5*cm))
story.append(Paragraph("<b>Características principales:</b>", style_body))
features = [
    "Punto de venta con búsqueda y código de barras",
    "Gestión de inventario con alertas de stock bajo",
    "Control de caja con apertura, cierre e historial",
    "Sistema de usuarios con roles (Dueño y Cajero)",
    "Exportación a Excel y PDF",
    "Modo oscuro y claro",
    "Base de datos SQLite local (sin servidor)",
    "Backup y restauración de datos",
]
for f in features:
    story.append(Paragraph(f"•  {f}", style_bullet))
story.append(PageBreak())

# =========== 2. INSTALACIÓN ===========
story.append(Paragraph("2. Instalación y Primer Inicio", style_heading))
story.append(Paragraph(
    "El sistema no necesita instalación. Simplemente ejecutá el archivo <b>Gestión Almacén 1.0.0.exe</b> "
    "y la app se abrirá automáticamente.",
    style_body
))
story.append(Paragraph("<b>Primer inicio:</b>", style_body))
steps = [
    "Al abrir por primera vez, se muestra la pantalla de login",
    "Ingresá con las credenciales por defecto: <b>admin / admin</b>",
    "El sistema crea automáticamente 5 productos de ejemplo",
    "Podés eliminarlos o modificarlos desde la pestaña Inventario",
]
for i, step in enumerate(steps, 1):
    story.append(Paragraph(f"{i}. {step}", style_bullet))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph(
    "<b>Ubicación de archivos:</b> La base de datos se guarda en "
    "<i>%APPDATA%\\gestion-almacen\\gestion-almacen.db</i>",
    style_small
))
story.append(PageBreak())

# =========== 3. LOGIN ===========
story.append(Paragraph("3. Pantalla de Login", style_heading))
story.append(Paragraph(
    "Al abrir la app, se muestra la pantalla de login. Cada usuario ingresa con su nombre de usuario "
    "y contraseña. La sesión se guarda automáticamente (no hay que loguearse cada vez).",
    style_body
))
story.append(Paragraph("<b>Credencial por defecto:</b> admin / admin (rol: Dueño)", style_body))
story.append(Paragraph(
    "Para cambiar de usuario, hacé click en <b>Salir</b> en la barra superior y logueate con otra cuenta.",
    style_body
))
story.append(PageBreak())

# =========== 4. POS ===========
story.append(Paragraph("4. Punto de Venta (POS)", style_heading))
story.append(Paragraph(
    "La pestaña <b>Venta</b> es el corazón del sistema. Desde ahí se buscan productos, se agregan al carrito "
    "y se realizan los cobros.",
    style_body
))
story.append(Paragraph("<b>Buscar productos:</b>", style_body))
story.append(Paragraph(
    "Escribí el nombre o código del producto en la barra de búsqueda. También podés filtrar por categoría "
    "usando los chips de arriba.",
    style_body
))
story.append(Paragraph("<b>Agregar al carrito:</b>", style_body))
story.append(Paragraph(
    "Hacé click en un producto para agregarlo. Si ya está en el carrito, se suma 1 unidad. "
    "Controlá la cantidad con los botones + y -.",
    style_body
))
story.append(Paragraph("<b>Cobrar:</b>", style_body))
steps = [
    "Click en <b>Cobrar $XXX</b> en el panel derecho",
    "O presioná <b>F12</b> como atajo de teclado",
    "Se descuenta el stock y se registra la venta",
    "Cada venta queda asociada al usuario que la cobró",
]
for s in steps:
    story.append(Paragraph(f"•  {s}", style_bullet))
story.append(PageBreak())

# =========== 5. REPONER ===========
story.append(Paragraph("5. Reponer Stock", style_heading))
story.append(Paragraph(
    "Desde la pestaña <b>Reponer</b> podés sumar stock a productos existentes:",
    style_body
))
story.append(Paragraph("•  <b>Por cámara:</b> escaneá el código de barras con la cámara del celular/PC", style_bullet))
story.append(Paragraph("•  <b>Manual:</b> tipeá el código SKU y presioná Enter", style_bullet))
story.append(Paragraph("•  Seleccioná la cantidad a sumar y confirmá", style_bullet))
story.append(PageBreak())

# =========== 6. INVENTARIO ===========
story.append(Paragraph("6. Gestión de Inventario", style_heading))
story.append(Paragraph(
    "La pestaña <b>Inventario</b> muestra todos los productos en una tabla completa con búsqueda, "
    "ordenamiento y alertas de stock bajo.",
    style_body
))
story.append(Paragraph("<b>Crear producto:</b> Click en 'Nuevo producto'. Completá: nombre, SKU (código de barras), "
    "categoría, costo, precio, stock y stock mínimo. El SKU no puede estar duplicado.", style_body))
story.append(Paragraph("<b>Editar producto:</b> Click en el ícono de lápiz. (Solo el dueño puede editar.)", style_body))
story.append(Paragraph("<b>Eliminar producto:</b> Click en el ícono de tachito. Se pide confirmación. (Solo el dueño.)", style_body))
story.append(Paragraph("<b>Exportar:</b> Click en 'Exportar' para descargar un archivo .xlsx con todo el inventario.", style_body))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph("<b>Permisos por rol:</b>", style_body))
story.append(Paragraph("•  <b>Dueño:</b> crear, editar, eliminar productos", style_bullet))
story.append(Paragraph("•  <b>Cajero:</b> solo puede crear productos nuevos (no editar ni eliminar)", style_bullet))
story.append(PageBreak())

# =========== 7. DASHBOARD ===========
story.append(Paragraph("7. Panel de Control (Dashboard)", style_heading))
story.append(Paragraph(
    "El <b>Panel</b> muestra un resumen de las operaciones del día:",
    style_body
))
story.append(Paragraph("•  <b>Ventas de hoy:</b> total recaudado y cantidad de tickets", style_bullet))
story.append(Paragraph("•  <b>Valor en stock:</b> valor total del inventario a costo", style_bullet))
story.append(Paragraph("•  <b>Alertas de stock bajo:</b> productos por debajo del mínimo", style_bullet))
story.append(Paragraph("•  <b>Últimas ventas:</b> historial con etiqueta de quién vendió", style_bullet))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph("<b>Filtrar por usuario (solo dueño):</b>", style_body))
story.append(Paragraph(
    "Usá el selector en la parte superior para ver las ventas de un usuario específico.",
    style_body
))
story.append(Paragraph("<b>Anular venta:</b>", style_body))
story.append(Paragraph(
    "Cada venta tiene un botón ⊘ (anular). Al tocarlo, se pide confirmación, el stock vuelve a estar "
    "disponible y la venta queda marcada como 'anulada' (el registro se mantiene).",
    style_body
))
story.append(PageBreak())

# =========== 8. CAJA ===========
story.append(Paragraph("8. Cierre de Caja", style_heading))
story.append(Paragraph(
    "La pestaña <b>Caja</b> permite controlar el dinero en efectivo (solo el dueño tiene acceso).",
    style_body
))
story.append(Paragraph("<b>Abrir caja:</b> Click en 'Abrir caja'. Se registra la hora de apertura.", style_body))
story.append(Paragraph("<b>Cerrar caja:</b> Ingresá el total de dinero contado. El sistema calcula la diferencia automáticamente.", style_body))
story.append(Paragraph("<b>Historial:</b> Los cierres anteriores se muestran con indicador visual:", style_body))
story.append(Paragraph("•  <b>Verde (ok):</b> coinciden los totales", style_bullet))
story.append(Paragraph("•  <b>Ámbar (+):</b> sobra dinero", style_bullet))
story.append(Paragraph("•  <b>Rojo (-):</b> falta dinero", style_bullet))
story.append(Paragraph("<b>Exportar PDF:</b> Se genera un PDF con el detalle de todas las ventas de la sesión, incluyendo quién vendió cada item.", style_body))
story.append(PageBreak())

# =========== 9. USUARIOS ===========
story.append(Paragraph("9. Gestión de Usuarios", style_heading))
story.append(Paragraph(
    "Solo el dueño puede gestionar usuarios desde la pestaña <b>Usuarios</b>.",
    style_body
))
story.append(Paragraph("•  <b>Crear usuario:</b> click en 'Nuevo usuario', elegí nombre, contraseña y rol (dueño o cajero)", style_bullet))
story.append(Paragraph("•  <b>Cambiar contraseña:</b> click en el ícono de llave, ingresá la contraseña actual y la nueva", style_bullet))
story.append(Paragraph("•  <b>Eliminar usuario:</b> click en el tachito (no podés eliminarte a vos mismo)", style_bullet))
story.append(PageBreak())

# =========== 10. SEGURIDAD ===========
story.append(Paragraph("10. Seguridad y Permisos", style_heading))
story.append(Paragraph(
    "El sistema tiene un modelo de permisos basado en roles para proteger las operaciones sensibles.",
    style_body
))
story.append(Paragraph("<b>Permisos por rol:</b>", style_body))
# Permissions table
perm_data = [
    ["Función", "Dueño", "Cajero"],
    ["Vender (POS)", "✅", "✅"],
    ["Reponer stock", "✅", "✅"],
    ["Crear producto", "✅", "✅"],
    ["Editar producto", "✅", "❌"],
    ["Eliminar producto", "✅", "❌"],
    ["Ver Panel", "✅", "✅"],
    ["Caja", "✅", "❌"],
    ["Usuarios", "✅", "❌"],
    ["Reset del sistema", "✅", "❌"],
    ["Anular ventas", "Cualquiera", "Solo las suyas"],
]
t = Table(perm_data, colWidths=[8*cm, 4*cm, 4*cm])
t.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), BG_DARK),
    ('TEXTCOLOR', (0, 0), (-1, 0), white),
    ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
    ('FONTSIZE', (0, 0), (-1, -1), 10),
    ('ALIGN', (1, 0), (-1, -1), 'CENTER'),
    ('GRID', (0, 0), (-1, -1), 0.5, HexColor("#CCCCCC")),
    ('ROWBACKGROUNDS', (0, 1), (-1, -1), [white, HexColor("#F5F2EB")]),
    ('TOPPADDING', (0, 0), (-1, -1), 6),
    ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
]))
story.append(t)
story.append(Spacer(1, 0.5*cm))
story.append(Paragraph("<b>Protecciones de seguridad:</b>", style_body))
story.append(Paragraph("•  Cajero no puede editar productos existentes", style_bullet))
story.append(Paragraph("•  Cada venta registra el usuario (userId + username)", style_bullet))
story.append(Paragraph("•  Anulación controlada (dueño anula cualquiera, cajero solo las suyas)", style_bullet))
story.append(Paragraph("•  Sesión persistente en localStorage", style_bullet))
story.append(PageBreak())

# =========== 11. BACKUP ===========
story.append(Paragraph("11. Backup y Restore", style_heading))
story.append(Paragraph(
    "Solo el dueño tiene acceso a estas funciones desde la barra superior.",
    style_body
))
story.append(Paragraph("•  <b>Exportar (↓):</b> descarga una copia de la base de datos como archivo .db", style_bullet))
story.append(Paragraph("•  <b>Restaurar (↑):</b> importa un archivo .db previamente exportado", style_bullet))
story.append(Paragraph("•  <b>Backup automático:</b> al iniciar la app, se crea una copia diaria en la carpeta de backups", style_bullet))
story.append(Paragraph(
    "<b>Tip:</b> Hacé backups regularmente. El archivo de backup está en: "
    "<i>%APPDATA%\\gestion-almacen\\backups\\</i>",
    style_small
))
story.append(PageBreak())

# =========== 12. RESET ===========
story.append(Paragraph("12. Reiniciar el Sistema", style_heading))
story.append(Paragraph(
    "El botón 🗑️ en la barra superior borra TODOS los datos y crea productos de ejemplo + usuario admin/admin.",
    style_body
))
story.append(Paragraph(
    "<b>Peligro:</b> Esta acción es irreversible. Se borran productos, ventas, sesiones y usuarios. "
    "Asegurate de hacer un backup antes.",
    style_body
))
story.append(PageBreak())

# =========== 13. LECTOR ===========
story.append(Paragraph("13. Lector de Código de Barras", style_heading))
story.append(Paragraph(
    "El lector de código de barras USB funciona como un <b>teclado (HID)</b>. Cuando escanea un código, "
    "lo 'tipea' en el campo que esté activo y luego envía Enter automáticamente.",
    style_body
))
story.append(Paragraph("<b>Requisitos:</b>", style_body))
story.append(Paragraph("•  Puerto USB disponible en la PC", style_bullet))
story.append(Paragraph("•  Lector configurado en modo <b>HID / Keyboard</b> (modo por defecto)", style_bullet))
story.append(Paragraph("•  Los códigos de barras deben estar cargados como SKU en el inventario", style_bullet))
story.append(Spacer(1, 0.3*cm))
story.append(Paragraph("<b>Marcas y modelos recomendados:</b>", style_body))
scanner_data = [
    ["Marca", "Modelo", "Precio aprox.", "Nota"],
    ["Zebra", "LS2208 / DS2208", "$25.000-50.000", "Estándar en retail"],
    ["Newland", "HR1580 / HR3280", "$25.000-45.000", "Buen soporte en Argentina"],
    ["Honeywell", "Voyager 1250g", "$30.000-60.000", "Calidad industrial"],
    ["Datalogic", "QW2520", "$20.000-40.000", "Buen precio/calidad"],
]
st = Table(scanner_data, colWidths=[3*cm, 4*cm, 4*cm, 5*cm])
st.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), BG_DARK),
    ('TEXTCOLOR', (0, 0), (-1, 0), white),
    ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
    ('FONTSIZE', (0, 0), (-1, -1), 9),
    ('GRID', (0, 0), (-1, -1), 0.5, HexColor("#CCCCCC")),
    ('ROWBACKGROUNDS', (0, 1), (-1, -1), [white, HexColor("#F5F2EB")]),
    ('TOPPADDING', (0, 0), (-1, -1), 5),
    ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
]))
story.append(st)
story.append(PageBreak())

# =========== 14. ATAJOS ===========
story.append(Paragraph("14. Atajos de Teclado", style_heading))
shortcut_data = [
    ["Tecla", "Acción"],
    ["F12", "Cobrar (en la pestaña Venta)"],
    ["Enter", "Buscar código / Escanear código de barras"],
]
st2 = Table(shortcut_data, colWidths=[4*cm, 12*cm])
st2.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), BG_DARK),
    ('TEXTCOLOR', (0, 0), (-1, 0), white),
    ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
    ('FONTSIZE', (0, 0), (-1, -1), 11),
    ('GRID', (0, 0), (-1, -1), 0.5, HexColor("#CCCCCC")),
    ('ROWBACKGROUNDS', (0, 1), (-1, -1), [white, HexColor("#F5F2EB")]),
    ('TOPPADDING', (0, 0), (-1, -1), 8),
    ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
]))
story.append(st2)
story.append(PageBreak())

# =========== 15. TECNOLOGÍAS ===========
story.append(Paragraph("15. Tecnologías Utilizadas", style_heading))
tech_data = [
    ["Capa", "Tecnología", "Versión"],
    ["Frontend", "React + Tailwind CSS", "18"],
    ["Desktop", "Electron + electron-builder", "33"],
    ["Base de datos", "SQLite (sql.js)", "1.11"],
    ["Build", "Vite", "6"],
    ["Exportación Excel", "xlsx", "-"],
    ["Exportación PDF", "jspdf + jspdf-autotable", "-"],
    ["Íconos", "lucide-react", "-"],
]
st3 = Table(tech_data, colWidths=[4*cm, 7*cm, 5*cm])
st3.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), BG_DARK),
    ('TEXTCOLOR', (0, 0), (-1, 0), white),
    ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
    ('FONTSIZE', (0, 0), (-1, -1), 10),
    ('GRID', (0, 0), (-1, -1), 0.5, HexColor("#CCCCCC")),
    ('ROWBACKGROUNDS', (0, 1), (-1, -1), [white, HexColor("#F5F2EB")]),
    ('TOPPADDING', (0, 0), (-1, -1), 6),
    ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
]))
story.append(st3)
story.append(Spacer(1, 1*cm))
story.append(Paragraph(
    "<b>Nota:</b> El sistema funciona como archivo .exe portable, sin necesidad de instalación. "
    "La base de datos es local (SQLite) y no requiere servidor.",
    style_body
))

# Build PDF
print("Generating PDF...")
doc.build(story)
sz = os.path.getsize(PDF_PATH)
print(f"PDF saved: {PDF_PATH}")
print(f"Size: {sz // 1024}KB")
