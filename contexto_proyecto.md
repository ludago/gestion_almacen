# Contexto del proyecto — Mostrador / Gestión Almacén

> **Última actualización:** 25/07/2026
> **Estado:** FASE 0 a FASE 4.5 completadas + .exe generado

## Stack actual

| Capa | Tecnología |
|---|---|
| Frontend | React 18 + Vite 6 + Tailwind CSS |
| Desktop | Electron 33 + electron-builder (.exe portable) |
| Base de datos | SQLite (sql.js v1.11 — WASM, sin compilación nativa) |
| Íconos | lucide-react |
| Exportación | xlsx (Excel), jspdf + jspdf-autotable (PDF) |

## Estado resumido

- **Login** con usuarios y roles (dueño / cajero) — ACTIVO con persistencia en localStorage
- **POS:** buscar productos, filtrar por categoría, carrito, F12 para cobrar, transacción atómica
- **Cada venta registra el vendedor** (userId + username)
- **Reponer stock:** escaneo por cámara o manual — dueño y cajero
- **Inventario:** CRUD completo, ordenar columnas, alertas stock bajo, exportar Excel
  - Cajero puede crear productos nuevos, **no puede editar ni eliminar**
  - Solo dueño puede editar y eliminar productos
- **Dashboard:** ventas del día, valor stock, alertas, últimas 15 ventas con etiqueta de vendedor
  - Filtro por usuario (solo dueño)
  - **Anular ventas** — devuelve stock y queda marcada como "anulada" (registro se mantiene)
  - Exportar ventas a Excel (incluye vendedor)
- **Cierre de caja:** apertura/cierre, diferencia esperado vs real, historial
  - Botón borrar cierre del historial
  - Exportar PDF (incluye vendedor)
- **Usuarios:** crear/eliminar/cambiar contraseña (solo dueño)
- **Reset del sistema:** modal React, verifica contraseña, borra todo, re-crea admin/admin
- **Modo oscuro:** toggle Sol/Luna, persiste en localStorage
- **Backup/Restore:** exportar/importar archivo .db desde diálogo de Windows
- **.exe portable:** `dist-electron/Gestión Almacén 1.0.0.exe` (~77 MB)

## Cómo retomar

```powershell
npm install                    # si clonaste de nuevo
npm run dev:electron           # desarrollo con Electron
npm run test:db                # tests SQLite

# Compilar
node node_modules/vite/bin/vite.js build                    # frontend
node node_modules/electron-builder/cli.js --win portable    # .exe
```

**Credenciales por defecto:** admin / admin (rol: dueño)

## Archivos clave

- `electron/database.js` → Schema SQL, CRUD, checkout, voidSale, migrations, seed
- `electron/main.js` → Ventana + todos los IPC handlers
- `electron/preload.js` → contextBridge con métodos por operación (require, NO import)
- `src/App.jsx` → Login, ruteo tabs, dark toggle, handlers (checkout, voidSale, reset)
- `src/components/PosTab.jsx` → POS con carrito
- `src/components/DashboardTab.jsx` → Panel con filtro usuario, anular ventas
- `src/components/CashRegisterTab.jsx` → Caja con borrar cierres
- `src/components/UserManagement.jsx` → ABM usuarios
- `src/components/LoginScreen.jsx` → Pantalla de login
- `src/exports.js` → Exportación Excel/PDF (incluye vendedor)
- `scripts/test-db.mjs` → Tests SQLite

## Siguiente fase: FASE 5 — Profesionalización

Ver `PLAN_DE_TRABAJO.md` para el detalle completo. Resumen:

1. **Factura electrónica** AFIP/proveedor
2. **Cobros integrados** (Mercado Pago, QR, tarjetas)
3. **Respaldo automático** de la DB
4. **Importar productos** desde Excel
5. **Modo kiosco** / pantalla táctil
6. **Build definitivo** con ícono .ico
7. **Auto-actualizaciones** (opcional)
8. **better-sqlite3** en vez de sql.js (más robusto)

## Pendientes conocidos

- Agregar ícono .ico a la app
- Verificar textos en pantalla (encoding) — la mayoría corregido 25/07/2026
