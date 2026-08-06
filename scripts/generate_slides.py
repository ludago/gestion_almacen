"""
Generate presentation slides, MP4 video, and PDF for Gestión Almacén.
All output goes to Documents/Gestion_Almacen_Presentacion/
"""
import os
import sys
from PIL import Image, ImageDraw, ImageFont
import math

OUTPUT_DIR = r"C:\Users\User\Documents\Gestion_Almacen_Presentacion"
os.makedirs(OUTPUT_DIR, exist_ok=True)

W, H = 1920, 1080

# Colors
BG_DARK = (35, 35, 35)
BG_LIGHT = (250, 246, 238)
ACCENT = (237, 232, 220)
TEXT_DARK = (35, 35, 35)
TEXT_LIGHT = (250, 246, 238)
AMBER = (212, 160, 23)
RED = (180, 74, 42)
GREEN = (34, 139, 34)
BLUE = (70, 130, 180)

# Fonts
try:
    font_title = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 72)
    font_subtitle = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 36)
    font_body = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 28)
    font_small = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 22)
    font_bold = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 36)
    font_big_bold = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 52)
    font_huge = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 96)
except:
    font_title = ImageFont.load_default()
    font_subtitle = font_body = font_small = font_bold = font_big_bold = font_huge = font_title

def draw_rounded_rect(draw, xy, radius, fill, outline=None):
    x0, y0, x1, y1 = xy
    draw.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline)

def draw_centered_text(draw, y, text, font, fill):
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    draw.text(((W - tw) // 2, y), text, font=font, fill=fill)

def draw_icon_box(draw, x, y, size, icon_char, bg_color, text_color=TEXT_DARK):
    draw_rounded_rect(draw, (x, y, x+size, y+size), 16, fill=bg_color)
    bbox = draw.textbbox((0, 0), icon_char, font=font_big_bold)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    draw.text((x + (size - tw) // 2, y + (size - th) // 2 - 5), icon_char, font=font_big_bold, fill=text_color)

def draw_check(draw, x, y, text, color=GREEN):
    draw.ellipse((x, y+4, x+20, y+24), fill=color)
    draw.text((x + 28, y), text, font=font_body, fill=TEXT_DARK)

def draw_feature_card(draw, x, y, w, h, title, items, icon_char, accent_color):
    draw_rounded_rect(draw, (x, y, x+w, y+h), 12, fill=(255,255,255), outline=(200,200,200))
    draw_rounded_rect(draw, (x, y, x+w, y+60), 12, fill=accent_color)
    draw.rectangle((x, y+30, x+w, y+60), fill=accent_color)
    draw.text((x + 15, y + 12), f"{icon_char}  {title}", font=font_bold, fill=(255,255,255))
    for i, item in enumerate(items):
        draw.text((x + 20, y + 75 + i * 32), f"•  {item}", font=font_small, fill=TEXT_DARK)

# ===================== SLIDES =====================

slides = []

# --- SLIDE 1: Title ---
img = Image.new("RGB", (W, H), BG_DARK)
draw = ImageDraw.Draw(img)
draw_centered_text(draw, 200, "Sistema de Gestión", font_huge, TEXT_LIGHT)
draw_centered_text(draw, 320, "para Almacén / Drugstore", font_big_bold, AMBER)
draw.line([(W//2 - 200, 420), (W//2 + 200, 420)], fill=AMBER, width=3)
draw_centered_text(draw, 460, "Mostrador", font_title, TEXT_LIGHT)
draw_centered_text(draw, 560, "Punto de Venta • Inventario • Caja • Usuarios", font_subtitle, (180,180,180))
draw_centered_text(draw, 700, "Versión 1.0.0", font_body, (120,120,120))
draw_centered_text(draw, 760, "React + Electron + SQLite  |  .exe Portable", font_small, (100,100,100))
draw_centered_text(draw, 880, "Luis Daniel Gomez  •  bytefix.tucuman@gmail.com", font_small, (100,100,100))
img.save(os.path.join(OUTPUT_DIR, "slide_01_title.png"))
slides.append(img)
print("  Slide 1: Title")

# --- SLIDE 2: Login ---
img = Image.new("RGB", (W, H), BG_DARK)
draw = ImageDraw.Draw(img)
draw_centered_text(draw, 80, "Pantalla de Login", font_big_bold, TEXT_LIGHT)
draw.line([(W//2 - 150, 150), (W//2 + 150, 150)], fill=AMBER, width=2)
draw_centered_text(draw, 180, "Seguridad con usuarios y roles", font_subtitle, (180,180,180))
# Mock login card
cx, cy = W//2, 580
draw_rounded_rect(draw, (cx-250, cy-220, cx+250, cy+220), 16, fill=(50,50,50))
draw_centered_text(draw, cy-180, "Mostrador", font_big_bold, TEXT_LIGHT)
draw_centered_text(draw, cy-120, "almacén · drugstore", font_small, (150,150,150))
# User field
draw_rounded_rect(draw, (cx-200, cy-50, cx+200, cy+10), 8, fill=(70,70,70))
draw.text((cx-185, cy-40), "Usuario", font=font_body, fill=(150,150,150))
# Pass field
draw_rounded_rect(draw, (cx-200, cy+30, cx+200, cy+90), 8, fill=(70,70,70))
draw.text((cx-185, cy+40), "Contraseña", font=font_body, fill=(150,150,150))
# Button
draw_rounded_rect(draw, (cx-200, cy+120, cx+200, cy+170), 8, fill=AMBER)
draw_centered_text(draw, cy+128, "Entrar", font_bold, TEXT_DARK)
draw_centered_text(draw, cy+190, "Credencial por defecto: admin / admin", font_small, (120,120,120))

# Features on the right
features = [
    "Sesión persistente (no re-login)",
    "Roles: Dueño y Cajero",
    "El cajero tiene permisos limitados",
    "Cada venta registra el vendedor",
]
for i, f in enumerate(features):
    draw_check(draw, 1100, 250 + i * 45, f)
img.save(os.path.join(OUTPUT_DIR, "slide_02_login.png"))
slides.append(img)
print("  Slide 2: Login")

# --- SLIDE 3: POS ---
img = Image.new("RGB", (W, H), BG_LIGHT)
draw = ImageDraw.Draw(img)
draw_rounded_rect(draw, (0, 0, W, 120), 0, fill=BG_DARK)
draw.text((60, 30), "Punto de Venta (POS)", font=font_big_bold, fill=TEXT_LIGHT)
draw.text((60, 80), "Búsqueda, carrito y cobro rápido", font=font_small, fill=(180,180,180))

# Mock POS layout
# Sidebar
draw_rounded_rect(draw, (40, 160, 260, H-40), 12, fill=(50,50,50))
sidebar_items = ["Venta", "Reponer", "Inventario", "Panel", "Caja", "Usuarios"]
for i, item in enumerate(sidebar_items):
    bg = AMBER if i == 0 else (70,70,70)
    draw_rounded_rect(draw, (50, 175 + i*50, 250, 215 + i*50), 8, fill=bg)
    draw.text((70, 182 + i*50), item, font=font_body, fill=TEXT_LIGHT if i==0 else (180,180,180))

# Product grid
draw_rounded_rect(draw, (280, 160, 1100, H-40), 12, fill=(255,255,255), outline=(220,220,220))
draw.text((300, 175), "🔍 Buscar producto...", font=font_body, fill=(150,150,150))
# Category chips
cats = ["Todos", "Almacén", "Bebidas", "Lácteos", "Snacks"]
x = 300
for cat in cats:
    w = len(cat) * 14 + 20
    bg = BG_DARK if cat == "Todos" else (230,230,230)
    tc = TEXT_LIGHT if cat == "Todos" else TEXT_DARK
    draw_rounded_rect(draw, (x, 220, x+w, 252), 16, fill=bg)
    draw.text((x+10, 224), cat, font=font_small, fill=tc)
    x += w + 10

# Product cards
products = ["Alfajor", "Leche", "Agua 500ml", "Galletitas", "Café", "Azúcar", "Aceite", "Fideos"]
for i, prod in enumerate(products):
    col = i % 4
    row = i // 4
    px = 300 + col * 200
    py = 280 + row * 200
    draw_rounded_rect(draw, (px, py, px+185, py+180), 10, fill=(245,242,235), outline=(220,215,205))
    draw_rounded_rect(draw, (px+50, py+15, px+135, py+95), 8, fill=(230,225,215))
    draw.text((px+65, py+35), "📦", font=font_body, fill=TEXT_DARK)
    draw.text((px+10, py+105), prod, font=font_small, fill=TEXT_DARK)
    draw.text((px+10, py+135), "$250", font=font_body, fill=BG_DARK)

# Cart panel
draw_rounded_rect(draw, (1120, 160, W-40, H-40), 12, fill=(50,50,50))
draw.text((1140, 175), "Carrito", font=font_bold, fill=TEXT_LIGHT)
draw.line([(1140, 215), (W-60, 215)], fill=(80,80,80), width=1)
cart_items = [("Alfajor x2", "$500"), ("Leche x1", "$380"), ("Agua x3", "$450")]
for i, (item, price) in enumerate(cart_items):
    draw.text((1140, 230 + i*40), item, font=font_small, fill=(180,180,180))
    draw.text((W-150, 230 + i*40), price, font=font_small, fill=AMBER)
draw.line([(1140, 360), (W-60, 360)], fill=(80,80,80), width=1)
draw.text((1140, 375), "Total:", font=font_bold, fill=TEXT_LIGHT)
draw.text((W-200, 375), "$1.330", font=font_big_bold, fill=AMBER)
draw_rounded_rect(draw, (1140, 440, W-60, 500), 10, fill=AMBER)
draw.text((1280, 450), "Cobrar $1.330", font=font_bold, fill=TEXT_DARK)
draw.text((1140, 520), "F12 = atajo de teclado", font=font_small, fill=(120,120,120))
img.save(os.path.join(OUTPUT_DIR, "slide_03_pos.png"))
slides.append(img)
print("  Slide 3: POS")

# --- SLIDE 4: Inventario ---
img = Image.new("RGB", (W, H), BG_LIGHT)
draw = ImageDraw.Draw(img)
draw_rounded_rect(draw, (0, 0, W, 120), 0, fill=BG_DARK)
draw.text((60, 30), "Gestión de Inventario", font=font_big_bold, fill=TEXT_LIGHT)
draw.text((60, 80), "CRUD completo con alertas de stock bajo", font=font_small, fill=(180,180,180))

# Mock table
draw_rounded_rect(draw, (40, 160, W-40, H-40), 12, fill=(255,255,255), outline=(220,220,220))
# Header
draw_rounded_rect(draw, (40, 160, W-40, 210), 12, fill=(50,50,50))
draw.rectangle((40, 200, W-40, 210), fill=(50,50,50))
headers = [("Producto", 60), ("SKU", 500), ("Categoría", 700), ("Costo", 900), ("Precio", 1050), ("Stock", 1250), ("Mín.", 1400)]
for text, x in headers:
    draw.text((x, 170), text, font=font_bold, fill=TEXT_LIGHT)

# Rows
rows = [
    ("Alfajor Triple", "ALF001", "Almacén", "$120", "$250", "45", "10"),
    ("Leche Entera 1L", "LEC001", "Lácteos", "$280", "$380", "8", "15"),
    ("Agua Mineral 500ml", "AGU001", "Bebidas", "$150", "$250", "3", "10"),
    ("Galletitas Cracker", "GAL001", "Snacks", "$80", "$160", "22", "8"),
    ("Café Molido 500g", "CAF001", "Almacén", "$900", "$1400", "12", "5"),
]
for i, row in enumerate(rows):
    y = 220 + i * 50
    bg = (250,248,242) if i % 2 == 0 else (255,255,255)
    draw.rectangle((40, y, W-40, y+50), fill=bg)
    for j, (text, x) in enumerate(zip(row, [60, 500, 700, 900, 1050, 1250, 1400])):
        color = RED if j == 5 and int(row[5]) < int(row[6]) else TEXT_DARK
        draw.text((x, y+10), text, font=font_body, fill=color)

# Alert badge
draw_rounded_rect(draw, (1250, 480, 1550, 530), 8, fill=(255,235,235))
draw.text((1260, 488), "⚠ Stock bajo: Leche, Agua", font=font_small, fill=RED)

# Features on right
draw_rounded_rect(draw, (40, 560, 600, H-40), 12, fill=(50,50,50))
draw.text((60, 580), "Funcionalidades", font=font_bold, fill=TEXT_LIGHT)
inv_features = [
    "Crear, editar, eliminar productos",
    "Código de barras (SKU) único",
    "Alertas de stock mínimo",
    "Ordenar por columna",
    "Exportar inventario a Excel",
    "Dueño: CRUD completo",
    "Cajero: solo crear productos",
]
for i, f in enumerate(inv_features):
    draw_check(draw, 70, 630 + i * 38, f, AMBER if i < 4 else GREEN)
img.save(os.path.join(OUTPUT_DIR, "slide_04_inventario.png"))
slides.append(img)
print("  Slide 4: Inventario")

# --- SLIDE 5: Dashboard ---
img = Image.new("RGB", (W, H), BG_LIGHT)
draw = ImageDraw.Draw(img)
draw_rounded_rect(draw, (0, 0, W, 120), 0, fill=BG_DARK)
draw.text((60, 30), "Panel de Control (Dashboard)", font=font_big_bold, fill=TEXT_LIGHT)
draw.text((60, 80), "Resumen de ventas, stock y alertas", font=font_small, fill=(180,180,180))

# Stat cards
stats = [
    ("Ventas Hoy", "$12.450", AMBER),
    ("Tickets", "18", BLUE),
    ("Stock Valor", "$285.000", GREEN),
    ("Alertas", "2", RED),
]
for i, (label, value, color) in enumerate(stats):
    x = 40 + i * 465
    draw_rounded_rect(draw, (x, 160, x+440, 280), 12, fill=(255,255,255), outline=(220,220,220))
    draw_rounded_rect(draw, (x, 160, x+440, 175), 12, fill=color)
    draw.rectangle((x, 165, x+440, 175), fill=color)
    draw.text((x+20, 195), label, font=font_body, fill=(120,120,120))
    draw.text((x+20, 230), value, font=font_big_bold, fill=TEXT_DARK)

# Recent sales table
draw_rounded_rect(draw, (40, 310, W-40, H-40), 12, fill=(255,255,255), outline=(220,220,220))
draw.text((60, 325), "Últimas 15 ventas", font=font_bold, fill=TEXT_DARK)
# Table header
draw_rounded_rect(draw, (60, 370, W-60, 410), 8, fill=(240,238,232))
sale_headers = [("Hora", 80), ("Vendedor", 250), ("Productos", 550), ("Total", 1400), ("Estado", 1600)]
for text, x in sale_headers:
    draw.text((x, 378), text, font=font_small, fill=(100,100,100))

# Sale rows
sales = [
    ("10:15", "admin", "Alfajor x2, Leche x1", "$880", "ok"),
    ("10:32", "admin", "Agua x3, Galletitas x1", "$910", "ok"),
    ("11:05", "lucia", "Café x1, Azúcar x1", "$1.920", "ok"),
    ("11:45", "admin", "Aceite x1, Fideos x2", "$1.680", "anulada"),
    ("12:10", "lucia", "Leche x2, Alfajor x4", "$1.760", "ok"),
]
for i, (time, user, prods, total, status) in enumerate(sales):
    y = 420 + i * 45
    bg = (255,240,240) if status == "anulada" else ((250,248,242) if i%2==0 else (255,255,255))
    draw.rectangle((60, y, W-60, y+42), fill=bg)
    draw.text((80, y+8), time, font=font_body, fill=TEXT_DARK)
    draw.text((250, y+8), user, font=font_body, fill=TEXT_DARK)
    draw.text((550, y+8), prods, font=font_body, fill=TEXT_DARK)
    draw.text((1400, y+8), total, font=font_body, fill=BG_DARK)
    status_color = RED if status == "anulada" else GREEN
    draw.text((1600, y+8), status, font=font_body, fill=status_color)

# Filter indicator
draw_rounded_rect(draw, (40, H-80, 350, H-40), 8, fill=(50,50,50))
draw.text((60, H-72), "👤 Filtrar por usuario", font=font_small, fill=TEXT_LIGHT)
img.save(os.path.join(OUTPUT_DIR, "slide_05_panel.png"))
slides.append(img)
print("  Slide 5: Panel")

# --- SLIDE 6: Caja ---
img = Image.new("RGB", (W, H), BG_LIGHT)
draw = ImageDraw.Draw(img)
draw_rounded_rect(draw, (0, 0, W, 120), 0, fill=BG_DARK)
draw.text((60, 30), "Cierre de Caja", font=font_big_bold, fill=TEXT_LIGHT)
draw.text((60, 80), "Control de apertura, cierre y diferencias  (solo dueño)", font=font_small, fill=(180,180,180))

# Open/Close mock
draw_rounded_rect(draw, (40, 160, 600, 380), 12, fill=(255,255,255), outline=(220,220,220))
draw.text((60, 175), "Sesión de Caja", font=font_bold, fill=TEXT_DARK)
draw_rounded_rect(draw, (60, 220, 280, 270), 8, fill=GREEN)
draw.text((90, 228), "Abrir Caja", font=font_bold, fill=TEXT_LIGHT)
draw_rounded_rect(draw, (300, 220, 580, 270), 8, fill=RED)
draw.text((340, 228), "Cerrar Caja", font=font_bold, fill=TEXT_LIGHT)

# Cash count
draw.text((60, 300), "Total en caja: $45.200", font=font_body, fill=TEXT_DARK)
draw.text((60, 340), "Esperado: $44.800  |  Diferencia: +$400", font=font_body, fill=GREEN)

# History
draw_rounded_rect(draw, (640, 160, W-40, H-40), 12, fill=(255,255,255), outline=(220,220,220))
draw.text((660, 175), "Historial de Cierres", font=font_bold, fill=TEXT_DARK)
draw_rounded_rect(draw, (660, 220, W-60, 260), 8, fill=(240,238,232))
cierre_headers = [("Fecha", 680), ("Monto", 900), ("Contado", 1100), ("Diferencia", 1350)]
for text, x in cierre_headers:
    draw.text((x, 228), text, font=font_small, fill=(100,100,100))

cierres = [
    ("24/07 18:00", "$44.800", "$44.800", "$0", GREEN),
    ("23/07 18:00", "$38.200", "$38.500", "+$300", AMBER),
    ("22/07 18:00", "$52.100", "$51.600", "-$500", RED),
]
for i, (fecha, monto, contado, dif, color) in enumerate(cierres):
    y = 275 + i * 50
    draw.rectangle((660, y, W-60, y+45), fill=(250,248,242) if i%2==0 else (255,255,255))
    draw.text((680, y+10), fecha, font=font_body, fill=TEXT_DARK)
    draw.text((900, y+10), monto, font=font_body, fill=TEXT_DARK)
    draw.text((1100, y+10), contado, font=font_body, fill=TEXT_DARK)
    draw.text((1350, y+10), dif, font=font_body, fill=color)

# Export button
draw_rounded_rect(draw, (660, 440, 950, 490), 8, fill=BLUE)
draw.text((690, 448), "Exportar PDF", font=font_bold, fill=TEXT_LIGHT)
img.save(os.path.join(OUTPUT_DIR, "slide_06_caja.png"))
slides.append(img)
print("  Slide 6: Caja")

# --- SLIDE 7: Usuarios ---
img = Image.new("RGB", (W, H), BG_LIGHT)
draw = ImageDraw.Draw(img)
draw_rounded_rect(draw, (0, 0, W, 120), 0, fill=BG_DARK)
draw.text((60, 30), "Gestión de Usuarios", font=font_big_bold, fill=TEXT_LIGHT)
draw.text((60, 80), "ABM de usuarios con roles  (solo dueño)", font=font_small, fill=(180,180,180))

# User cards
users_data = [
    ("admin", "Dueño", "Acceso completo", AMBER, "👑"),
    ("lucia", "Cajero", "POS + Inventario (crear)", BLUE, "👤"),
    ("carlos", "Cajero", "POS + Inventario (crear)", BLUE, "👤"),
]
for i, (name, role, desc, color, icon) in enumerate(users_data):
    x = 40 + i * 620
    draw_rounded_rect(draw, (x, 160, x+600, 340), 12, fill=(255,255,255), outline=(220,220,220))
    draw_rounded_rect(draw, (x, 160, x+600, 220), 12, fill=color)
    draw.rectangle((x, 210, x+600, 220), fill=color)
    draw.text((x+20, 170), f"{icon}  {name}", font=font_big_bold, fill=TEXT_LIGHT)
    draw.text((x+20, 240), f"Rol: {role}", font=font_body, fill=TEXT_DARK)
    draw.text((x+20, 280), desc, font=font_small, fill=(120,120,120))
    # Action buttons
    draw_rounded_rect(draw, (x+20, 310, x+120, 335), 6, fill=(230,230,230))
    draw.text((x+35, 313), "🔑 Pass", font=font_small, fill=TEXT_DARK)
    if name != "admin":
        draw_rounded_rect(draw, (x+130, 310, x+230, 335), 6, fill=(255,235,235))
        draw.text((x+145, 313), "🗑 Eliminar", font=font_small, fill=RED)

# Permissions table
draw_rounded_rect(draw, (40, 380, W-40, H-40), 12, fill=(255,255,255), outline=(220,220,220))
draw.text((60, 395), "Permisos por rol", font=font_bold, fill=TEXT_DARK)
perms = [
    ("Función", "Dueño", "Cajero"),
    ("Vender (POS)", "✅", "✅"),
    ("Reponer stock", "✅", "✅"),
    ("Crear producto", "✅", "✅"),
    ("Editar producto", "✅", "❌"),
    ("Eliminar producto", "✅", "❌"),
    ("Ver Panel", "✅", "✅"),
    ("Caja", "✅", "❌"),
    ("Usuarios", "✅", "❌"),
    ("Reset del sistema", "✅", "❌"),
]
for i, (func, owner, cashier) in enumerate(perms):
    y = 435 + i * 35
    bg = (240,238,232) if i == 0 else ((250,248,242) if i%2==0 else (255,255,255))
    draw.rectangle((60, y, W-60, y+33), fill=bg)
    f = font_bold if i == 0 else font_body
    draw.text((80, y+5), func, font=f, fill=TEXT_DARK)
    draw.text((800, y+5), owner, font=f, fill=GREEN if owner == "✅" else TEXT_DARK)
    draw.text((1200, y+5), cashier, font=f, fill=GREEN if cashier == "✅" else RED)
img.save(os.path.join(OUTPUT_DIR, "slide_07_usuarios.png"))
slides.append(img)
print("  Slide 7: Usuarios")

# --- SLIDE 8: Security ---
img = Image.new("RGB", (W, H), BG_DARK)
draw = ImageDraw.Draw(img)
draw_centered_text(draw, 60, "Seguridad", font_big_bold, TEXT_LIGHT)
draw.line([(W//2 - 100, 120), (W//2 + 100, 120)], fill=AMBER, width=2)

# Protection features
protections = [
    ("Cajero no edita stock", "Solo puede crear productos nuevos"),
    ("Cada venta registra vendedor", "userId + username en cada registro"),
    ("Anulación controlada", "Dueño anula cualquiera, cajero solo las suyas"),
    ("Roles separados", "Permisos claros entre dueño y cajero"),
    ("Cierre de caja con historial", "Diferencias visibles (verde/ámbbar/rojo)"),
    ("Backup y Restore", "Exportar/importar base de datos"),
]
for i, (title, desc) in enumerate(protections):
    y = 170 + i * 120
    draw_rounded_rect(draw, (100, y, W-100, y+100), 10, fill=(50,50,50))
    draw.ellipse((120, y+30, 145, y+55), fill=AMBER)
    draw.text((160, y+20), title, font=font_bold, fill=TEXT_LIGHT)
    draw.text((160, y+60), desc, font=font_small, fill=(150,150,150))
img.save(os.path.join(OUTPUT_DIR, "slide_08_seguridad.png"))
slides.append(img)
print("  Slide 8: Seguridad")

# --- SLIDE 9: Tech Stack ---
img = Image.new("RGB", (W, H), BG_LIGHT)
draw = ImageDraw.Draw(img)
draw_rounded_rect(draw, (0, 0, W, 120), 0, fill=BG_DARK)
draw.text((60, 30), "Tecnologías", font=font_big_bold, fill=TEXT_LIGHT)
draw.text((60, 80), "Stack moderno, rápido y portable", font=font_small, fill=(180,180,180))

techs = [
    ("React 18", "Frontend moderno y reactivo", (97, 218, 251)),
    ("Electron 33", "App de escritorio multiplataforma", (78, 88, 105)),
    ("SQLite", "Base de datos local sin servidor", (0, 150, 214)),
    ("Tailwind CSS", "Estilos rápidos y consistentes", (56, 178, 172)),
    ("Vite 6", "Build ultrarrápido", (189, 52, 254)),
    ("xlsx + jspdf", "Exportación Excel y PDF", (34, 139, 34)),
]
for i, (name, desc, color) in enumerate(techs):
    col = i % 3
    row = i // 3
    x = 40 + col * 620
    y = 160 + row * 240
    draw_rounded_rect(draw, (x, y, x+600, y+210), 12, fill=(255,255,255), outline=(220,220,220))
    draw_rounded_rect(draw, (x, y, x+600, y+60), 12, fill=color)
    draw.rectangle((x, y+50, x+600, y+60), fill=color)
    draw.text((x+20, y+12), name, font=font_bold, fill=TEXT_LIGHT)
    draw.text((x+20, y+80), desc, font=font_body, fill=(100,100,100))

# .exe badge
draw_rounded_rect(draw, (W//2-150, H-120, W//2+150, H-50), 12, fill=BG_DARK)
draw.text((W//2-100, H-108), ".exe Portable", font=font_big_bold, fill=AMBER)
img.save(os.path.join(OUTPUT_DIR, "slide_09_tech.png"))
slides.append(img)
print("  Slide 9: Tech Stack")

# --- SLIDE 10: Closing ---
img = Image.new("RGB", (W, H), BG_DARK)
draw = ImageDraw.Draw(img)
draw_centered_text(draw, 200, "Gestión Almacén", font_huge, TEXT_LIGHT)
draw_centered_text(draw, 340, "Sistema completo para tu negocio", font_big_bold, AMBER)
draw.line([(W//2 - 200, 430), (W//2 + 200, 430)], fill=AMBER, width=3)
draw_centered_text(draw, 480, " POS  •  Inventario  •  Caja  •  Usuarios  •  Seguridad", font_body, (180,180,180))
draw_centered_text(draw, 580, "Portable, sin instalación, listo para usar", font_subtitle, TEXT_LIGHT)
draw_centered_text(draw, 720, "Luis Daniel Gomez", font_big_bold, TEXT_LIGHT)
draw_centered_text(draw, 780, "bytefix.tucuman@gmail.com", font_body, AMBER)
draw_centered_text(draw, 880, "Versión 1.0.0  •  2026", font_small, (100,100,100))
img.save(os.path.join(OUTPUT_DIR, "slide_10_cierre.png"))
slides.append(img)
print("  Slide 10: Cierre")

print(f"\n=== {len(slides)} slides generated ===")
for f in sorted(os.listdir(OUTPUT_DIR)):
    if f.endswith('.png'):
        sz = os.path.getsize(os.path.join(OUTPUT_DIR, f))
        print(f"  {f} ({sz//1024}KB)")
