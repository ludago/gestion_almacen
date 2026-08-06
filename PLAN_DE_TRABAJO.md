# PLAN DE TRABAJO — Sistema de Gestión para Almacén / Drugstore

**Última actualización:** 25/07/2026

## Stack
- **Frontend:** React 18 + Vite 6 + Tailwind CSS
- **Desktop:** Electron 33 + electron-builder → `.exe` portable
- **Base de datos local:** SQLite (sql.js — WASM, sin compilación nativa)
- **Versión nube (futura):** Supabase (PostgreSQL)

---

## FASE 0 — Scaffold y migración ✅ COMPLETADA

- [x] Proyecto Vite + React
- [x] Tailwind CSS configurado
- [x] Componentes separados (PosTab, InventoryTab, DashboardTab, etc.)
- [x] Electron agregado (main.js, preload.js, database.js)
- [x] `npm run dev:electron` funciona

---

## FASE 1 — Base de datos real (SQLite) ✅ COMPLETADA

- [x] Schema: products, sales, users, sessions, config
- [x] CRUD completo en database.js
- [x] Checkout transaccional (BEGIN/COMMIT/ROLLBACK)
- [x] Migración automática desde viejo formato
- [x] Seed data si DB está vacía
- [x] Test: `npm run test:db`

---

## FASE 2 — Autenticación y roles ✅ COMPLETADA

- [x] Login con LoginScreen.jsx (ACTIVO, no fake)
- [x] Sesión persistida en localStorage
- [x] Roles: owner (dueño) y cashier (cajero)
- [x] Dueño: acceso completo
- [x] Cajero: POS + Reponer + Inventario (CRUD) + Panel
- [x] Botón "Salir" para cerrar sesión
- [x] Gestión de usuarios (crear/eliminar/cambiar contraseña)
- [x] Seed: admin / admin (rol owner)

---

## FASE 3 — Operación diaria ✅ COMPLETADA

- [x] Editar producto con modal
- [x] Cierre de caja (apertura, historial, diferencia)
- [x] Exportar ventas a Excel
- [x] Exportar inventario a Excel
- [x] Exportar cierre de caja a PDF

---

## FASE 4 — Mejoras de UX ✅ COMPLETADA

- [x] Filtro por categoría en POS
- [x] Atajo F12 para cobrar
- [x] Ordenar columnas en inventario
- [x] Modo oscuro con CSS custom properties
- [x] Backup/Restore de DB
- [x] Login activo con modal React

---

## FASE 4.5 — Tracking y permisos ✅ COMPLETADA (25/07/2026)

### Tracking de ventas
- [x] Campos userId y username en tabla sales
- [x] Migración automática ALTER TABLE para DBs viejas
- [x] Checkout recibe y guarda el usuario
- [x] Excel de ventas incluye columna "Vendedor"
- [x] PDF de cierre incluye columna "Vendedor"

### Permisos de cajero expandidos
- [x] Cajero puede crear productos
- [x] Cajero puede editar productos
- [x] Cajero puede reponer stock
- [x] Cajero NO puede eliminar productos (solo dueño)
- [x] Cajero NO puede acceder a Caja (solo dueño)
- [x] Cajero NO puede acceder a Usuarios (solo dueño)
- [x] Cajero NO puede resetear el sistema (solo dueño)

### Dashboard mejorado
- [x] Filtro por usuario (selector, solo dueño)
- [x] Etiqueta de vendedor en cada venta
- [x] Últimas 15 ventas (antes 8)

### Anular ventas
- [x] Función voidSale() en database.js (transacción atómica)
- [x] Devuelve stock de cada producto
- [x] Botón ⊘ en historial de ventas
- [x] Dueño anula cualquier venta, cajero solo las suyas

### Borrar cierres de caja
- [x] Función deleteSession() en database.js
- [x] Botón basura por cada cierre del historial
- [x] Confirmación antes de borrar

### Fix de reset
- [x] Modal React en vez de prompt() nativo
- [x] Después del reset se re-crea admin/admin

---

## FASE 5 — Seguridad y prevención de robo interno ⚠️ PRIORIDAD

### Vulnerabilidades identificadas

| # | Escenario | Riesgo | Estado |
|---|-----------|--------|--------|
| 1 | Vendedor cobra en efectivo, no registra venta, baja stock manualmente en Inventario | Robo directo | **FIX RÁPIDO APLICADO** — cajero no puede editar productos existentes |
| 2 | Vendedor registra venta, la cobra, después la anula desde Panel y se queda la plata | Robo vía void | Pendiente |
| 3 | Vendedor cambia precio temporalmente, vende, después lo vuelve a poner | Manipulación de precio | Pendiente |
| 4 | Vendedor crea producto falso, lo vende, después lo borra | Producto fantasma | Pendiente |

### Fix rápido aplicado (25/07/2026)

- **Cajero NO puede editar productos existentes** (ni stock, ni precio, ni nombre)
- **Cajero SÍ puede crear productos nuevos** (dar de alta items)
- **Solo el dueño puede editar, eliminar y ver precios de costo**

### Pendiente para implementar (FASE 5.1 — Auditoría)

- [ ] **Tabla `audit_log`**: registrar cada cambio de stock con usuario, fecha, tipo (venta/restock/edición/manual), valor anterior y nuevo
- [ ] **Restringir edición de stock**: solo vía POS (venta) o Reponer (sumar stock). No permitir edición directa del campo stock
- [ ] **Log de anulaciones**: cada voidSale registra motivo obligatorio
- [ ] **Log de cambios de precio**: registrar precio anterior y nuevo
- [ ] **Reporte de auditoría**: vista para el dueño de todos los movimientos sospechosos
- [ ] **Alertas automáticas**: notificar si hay muchas anulaciones o edición frecuente de stock
- [ ] **Cerrar sesión automática**: después de X minutos de inactividad

### 5.1 — Factura electrónica
- [ ] Investigar proveedor (Factronix, Efact, AfterOffice)
- [ ] Integrar API de facturación
- [ ] Guardar CAE / QR en la venta
- [ ] Vista previa del comprobante
- [ ] Reimpresión de comprobantes

### 5.2 — Cobros integrados
- [ ] Mercado Pago: QR + cobro por tarjeta
- [ ] Registrar medio de pago (efectivo / MP / tarjeta / transferencia)
- [ ] Cobro mixto
- [ ] Desglose por medio de pago en Dashboard y Cierre

### 5.3 — Respaldo automático
- [ ] Copiar DB al cerrar la app
- [ ] Opción de respaldo en la nube (Google Drive / Dropbox)
- [ ] Restaurar desde respaldo automático

### 5.4 — Importar desde Excel
- [ ] Importar productos: seleccionar .xlsx → crear en lote
- [ ] Validar columnas y formato

### 5.5 — Modo kiosco
- [ ] Maximizar ventana al iniciar
- [ ] Botones más grandes
- [ ] Ocultar cursor (solo táctil)
- [ ] Configuración para activar/desactivar

### 5.6 — Build y distribución
- [ ] Ícono .ico de la app
- [ ] Configurar electron-builder con ícono
- [ ] Generar .exe instalador (NSIS)
- [ ] Probar en Windows limpio

### 5.7 — Auto-actualizaciones (opcional)
- [ ] electron-updater con GitHub Releases
- [ ] Buscar actualizaciones al iniciar
- [ ] Notificar nueva versión

### 5.8 — Mejoras técnicas
- [ ] Reemplazar sql.js por better-sqlite3 (más robusto, sin WASM)
- [ ] Agregar reintento automático en save() con backoff
- [ ] Indicador visual de sync status

---

## FASE 6 — Versión Nube (a futuro)

- [ ] Migrar a Supabase (PostgreSQL)
- [ ] Multi-sucursal
- [ ] App mobile para reposición (PWA)
