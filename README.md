# Gestion Almacen

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react)
![Electron](https://img.shields.io/badge/Electron-33.2-47848F?logo=electron)
![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-06B6D4?logo=tailwindcss)
![SQLite](https://img.shields.io/badge/SQLite-sql.js-003B57?logo=sqlite)

Sistema de gestión para almacenes y drugstores. Aplicación de escritorio 100% offline con point of sale, control de inventario, registro de caja y reportes.

---

## Features

### Punto de Venta (POS)
- Grilla de productos con búsqueda y filtros por categoría
- Soporte para escáner de códigos de barras (USB HID)
- Carrito de compras con validación de stock
- Checkout transaccional con atómico SQLite (BEGIN/COMMIT/ROLLBACK)
- Atajo de teclado F12 para cobrar

### Control de Inventario
- ABM completo de productos (alta, baja, modificación)
- Búsqueda y ordenamiento por columnas
- Alertas de stock mínimo con resaltado visual
- Exportación a Excel (.xlsx)

### Reposición de Stock
- Modo cámara: detección de código de barras nativa (BarcodeDetector API)
- Modo manual: ingreso por SKU
- Soporte: EAN-13, EAN-8, UPC-A, UPC-E, Code-128

### Dashboard
- Tarjetas de estadísticas: ventas del día, valor total del inventario, alertas de stock
- Lista de ventas recientes con vendedor
- Anulación de ventas con devolución automática de stock
- Filtro por vendedor (solo dueño)

### Registro de Caja
- Apertura y cierre de sesiones
- Cálculo automático de diferencias (sobrante/faltante)
- Historial con indicadores de color
- Exportación de cierre a PDF con detalle de ventas

### Gestión de Usuarios
- Dos roles: Dueño (acceso total) y Cajero (limitado)
- Contraseñas hasheadas con SHA-256
- Crear, modificar y eliminar usuarios

### Sistema
- Modo oscuro / claro con persistencia
- Backup automático diario
- Backup y restauración manual
- Reset completo del sistema
- Menú de aplicación personalizado con manual de usuario

---

## Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18 + Vite 6 + Tailwind CSS 3 |
| Escritorio | Electron 33 + electron-builder |
| Base de datos | SQLite (sql.js v1.11 - WebAssembly) |
| Iconos | lucide-react |
| Exportación Excel | xlsx (SheetJS) |
| Exportación PDF | jsPDF + jspdf-autotable |
| Fuentes | Space Grotesk (UI), IBM Plex Mono (monospace) |

---

## Arquitectura

```
Renderer (React)                  Main Process (Electron)           Base de datos
┌────────────────────┐           ┌────────────────────┐           ┌──────────┐
│  src/App.jsx       │           │  electron/main.js  │           │          │
│  (estado global,   │ ──────>   │  (IPC handlers,    │ ──────>   │  SQLite  │
│   routing de tabs) │  window   │   menú, diálogos)  │  sql.js   │  (WASM)  │
│                    │  .api.*   │                    │           │          │
│  Componentes:      │           │  electron/         │           │  .db     │
│  - PosTab          │           │  database.js       │           │  en disco│
│  - InventoryTab    │           │  (CRUD, transac-   │           │          │
│  - DashboardTab    │           │   ciones, backup)  │           └──────────┘
│  - CashRegisterTab │           │                    │
│  - UserManagement  │           │  electron/         │
│  - LoginScreen     │           │  preload.js        │
│                    │           │  (contextBridge)   │
│  src/exports.js    │           └────────────────────┘
│  (XLSX, jsPDF)     │
└────────────────────┘
```

---

## Instalación

### Requisitos
- [Node.js](https://nodejs.org/) v18+
- npm

### Pasos

```bash
# Clonar el repositorio
git clone https://github.com/ludago/gestion_almacen.git
cd gestion_almacen

# Instalar dependencias
npm install

# Ejecutar en modo desarrollo (frontend)
npm run dev

# Ejecutar en modo desarrollo (Electron + frontend)
npm run dev:electron

# Construir el ejecutable portable
npm run build:exe
```

---

## Comandos Disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo Vite |
| `npm run dev:electron` | Electron con hot reload |
| `npm run build` | Build del frontend |
| `npm run build:electron` | Build completo + Electron |
| `npm run build:exe` | Generar .exe portable |
| `npm run preview` | Preview del build |
| `npm run test:db` | Tests de SQLite |

---

## Credenciales por Defecto

| Usuario | Contraseña | Rol |
|---------|-----------|-----|
| admin | admin | Dueño |

---

## Estructura del Proyecto

```
gestion_almacen/
├── electron/
│   ├── main.js            # Proceso principal: ventana, IPC, menú, diálogos
│   ├── preload.js         # Bridge exposes window.api.* via contextBridge
│   └── database.js        # Lógica SQLite: schema, CRUD, transacciones, backup
├── src/
│   ├── App.jsx            # Componente raíz: login, routing, handlers
│   ├── components/
│   │   ├── LoginScreen.jsx
│   │   ├── PosTab.jsx
│   │   ├── RestockTab.jsx
│   │   ├── InventoryTab.jsx
│   │   ├── DashboardTab.jsx
│   │   ├── CashRegisterTab.jsx
│   │   ├── UserManagement.jsx
│   │   ├── NewProductModal.jsx
│   │   ├── EditProductModal.jsx
│   │   └── StatCard.jsx
│   ├── exports.js         # Exportación Excel y PDF
│   └── utils.js           # Helpers uid() y money()
├── scripts/               # Scripts de testing y utilidades
├── public/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

---

## Base de Datos

SQLite almacena en `%APPDATA%\gestion-almacen\gestion-almacen.db`

**Tablas:**
- `products` — Productos (id, name, sku, price, cost, stock, minStock, category)
- `sales` — Ventas (id, date, items JSON, total, userId, username)
- `users` — Usuarios (id, username, password_hash, role)
- `sessions` — Sesiones de caja (id, userId, openedAt, closedAt, expectedTotal, actualTotal)

**Seguridad de datos:**
- Escritura atómica (rename .tmp → .db)
- Recuperación ante corrupción
- Backup diario automático

---

## Autor

**Luis Daniel Gomez** — bytefix.tucuman@gmail.com

---

## Licencia

MIT
