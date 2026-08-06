# Estado Actual del Proyecto — Gestión Almacén

**Última actualización:** 25/07/2026

## Stack
- **Frontend:** React 18 + Vite 6 + Tailwind CSS
- **Desktop:** Electron 33 + electron-builder → `.exe` portable
- **Base de datos:** SQLite (sql.js v1.11 — WASM, sin compilación nativa)
- **Íconos:** lucide-react
- **Exportaciones:** xlsx (Excel), jspdf + jspdf-autotable (PDF)

---

## Archivos del proyecto

```
gestion_almacen/
├── electron/
│   ├── main.js        → Ventana Electron, handlers IPC (todos los canales)
│   ├── preload.js     → Bridge window.api.* (require, NO import)
│   └── database.js    → SQLite: schema, CRUD, checkout, voidSale, sesiones, status
├── src/
│   ├── main.jsx       → Entry point React
│   ├── App.jsx        → Login, ruteo de tabs, estado global, handlers
│   ├── index.css      → Estilos Tailwind
│   ├── utils.js       → uid(), money()
│   ├── exports.js     → Exportación a Excel/PDF (incluye vendedor)
│   └── components/
│       ├── PosTab.jsx           → POS con carrito, barcode, F12
│       ├── RestockTab.jsx       → Reposición por cámara o manual
│       ├── InventoryTab.jsx     → Tabla productos, CRUD
│       ├── DashboardTab.jsx     → Panel: stats, filtro usuario, anular ventas
│       ├── CashRegisterTab.jsx  → Apertura/cierre de caja, borrar cierres
│       ├── UserManagement.jsx   → ABM de usuarios + cambio contraseña
│       ├── LoginScreen.jsx      → Pantalla de login (ACTIVA)
│       ├── NewProductModal.jsx  → Modal alta producto
│       ├── EditProductModal.jsx → Modal edición producto
│       └── StatCard.jsx         → Componente tarjeta de estadística
├── scripts/
│   └── test-db.mjs    → Test unitario de SQLite
├── dist/              → Build frontend (Vite)
├── dist-electron/     → Build Electron (win-unpacked/ + .exe portable)
└── package.json
```

---

## Tablas SQL

| Tabla | Columnas | Estado |
|---|---|---|
| `products` | id, name, sku (UNIQUE), price, cost, stock, minStock, category, createdAt, updatedAt | ✅ |
| `sales` | id, date, items (JSON), total, **userId**, **username** | ✅ |
| `users` | id, username (UNIQUE), password_hash, role (owner/cashier) | ✅ |
| `sessions` | id, userId, openedAt, closedAt, expectedTotal, actualTotal, difference | ✅ |
| `config` | key (PK), value | ✅ |

**Migraciones:** userId y username se agregan automáticamente con ALTER TABLE si no existen.

---

## Funcionalidad implementada

### Login
- LoginScreen activo con usuario/contraseña
- Sesión persistida en localStorage
- Botón "Salir" para cerrar sesión
- Credencial por defecto: admin / admin

### POS (Venta)
- Búsqueda por nombre/código
- Filtro por categoría
- Carrito con control de stock
- Atajo F12 para cobrar
- Cada venta registra el vendedor (userId + username)
- Checkout transaccional

### Inventario
- Alta/edición con modal
- Validación SKU duplicado
- Ordenar columnas
- Alertas stock bajo
- Exportar a Excel
- Dueño y cajero pueden crear/editar
- Solo dueño puede eliminar

### Reponer stock
- Escaneo por cámara o manual
- Dueño y cajero pueden reponer

### Panel (Dashboard)
- Stats del día (ventas, stock, alertas)
- Últimas 15 ventas con etiqueta de vendedor
- Filtro por usuario (solo dueño)
- Botón ⊘ anular venta (devuelve stock)
- Exportar ventas a Excel (con vendedor)

### Cierre de caja (solo dueño)
- Apertura/cierre de sesión
- Total esperado vs real
- Historial con botón borrar cierre
- Exportar a PDF (con vendedor)

### Gestión de usuarios (solo dueño)
- Crear/eliminar/cambiar contraseña
- No permite auto-eliminarse

### Reset del sistema (solo dueño)
- Modal React (no prompt nativo)
- Verifica contraseña admin
- Borra todo + re-crea admin/admin

### Anular ventas
- Transacción atómica: devuelve stock + borra venta
- Dueño anula cualquier venta, cajero solo las suyas

### Modo oscuro
- Botón Sol/Luna en header
- Persiste en localStorage

### Backup / Restore
- Exportar DB a archivo .db
- Restaurar desde archivo .db
- Backup automático diario

---

## API expuesta (window.api.*)

| Método | Descripción |
|---|---|
| `get(key)` / `set(key, value)` | Config genérica |
| `getProducts()` | Todos los productos |
| `getProductById(id)` | Producto por ID |
| `createProduct(data)` | Crear producto |
| `updateProduct(id, data)` | Actualizar producto |
| `deleteProduct(id)` | Eliminar producto |
| `updateProductStock(sku, delta)` | Aumentar/reducir stock |
| `getSales()` | Todas las ventas (con userId, username) |
| `createSale(data)` | Crear venta |
| `checkout(cart, total, user)` | Venta atómica (con usuario) |
| `voidSale(saleId)` | Anular venta (devuelve stock) |
| `getUsers()` / `createUser()` / `verifyPassword()` / `deleteUser()` / `changePassword()` | Usuarios |
| `getSessions()` / `createSession()` / `closeSession()` / `deleteSession()` | Sesiones de caja |
| `backupDB()` / `restoreDB()` / `resetDB()` / `getDbStatus()` | DB management |

---

## Cómo usar

| Acción | Comando |
|---|---|
| Desarrollo frontend | `npm run dev` |
| Probar con Electron + SQLite | `npm run dev:electron` |
| Compilar frontend | `node node_modules/vite/bin/vite.js build` |
| Compilar .exe portable | `node node_modules/electron-builder/cli.js --win portable` |
| Testear SQLite | `npm run test:db` |
| Ejecutar .exe | `dist-electron/Gestión Almacén 1.0.0.exe` |

---

## Siguiente fase: FASE 5 — Profesionalización

1. Factura electrónica (AFIP o proveedor local)
2. Cobros integrados (Mercado Pago, tarjetas, QR)
3. Respaldo automático de la DB
4. Importar productos desde Excel
5. Modo kiosco / pantalla táctil
6. Ícono .ico + build definitivo
7. Auto-actualizaciones (opcional)
8. Reemplazar sql.js por better-sqlite3
