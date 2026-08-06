open# Gestión Almacén — Documentación del Sistema

**Fecha:** 23/07/2026
**Estado:** Funcional con bugs conocidos pendientes

---

## 1. Qué es

Sistema POS (punto de venta) de escritorio para almacén / drugstore. Hecho con React + Electron + SQLite (sql.js). Corre como `.exe` portable en Windows.

---

## 2. Para compilar y correr

```powershell
# Desarrollo (con hot reload)
npm run dev:electron

# Compilar frontend
npx vite build

# Compilar .exe (desempaquetado, rápido)
npx electron-builder --win dir

# Compilar .exe portátil
npm run build:exe
```

El ejecutable queda en `dist-electron\win-unpacked\Gestión Almacén.exe`

---

## 3. Archivos principales

| Archivo | Qué hace |
|---------|----------|
| `electron/main.js` | Proceso principal de Electron. Crea la ventana, registra handlers IPC |
| `electron/preload.js` | Expone `window.api` al frontend (usa `require()`, NO `import`) |
| `electron/database.js` | Toda la lógica de SQLite: CRUD, checkout, sesiones, status |
| `src/App.jsx` | Componente raíz. Estado global, handlers, routing de pestañas |
| `src/components/PosTab.jsx` | Pantalla de venta (carrito, búsqueda, F12 para cobrar) |
| `src/components/CashRegisterTab.jsx` | Apertura y cierre de caja |
| `src/components/InventoryTab.jsx` | Lista de productos, crear/editar/eliminar |
| `src/components/RestockTab.jsx` | Rep stock por cámara o código manual |
| `src/components/DashboardTab.jsx` | Panel con estadísticas y alertas |
| `src/components/UserManagement.jsx` | ABM de usuarios, cambio de contraseña |
| `src/components/NewProductModal.jsx` | Modal para crear producto |
| `src/components/EditProductModal.jsx` | Modal para editar producto |
| `src/exports.js` | Exportar a Excel (ventas/inventario) y PDF (cierre de caja) |
| `src/utils.js` | Helpers: `uid()`, `money()` |
| `package.json` | Config de build, dependencias |

---

## 4. Base de datos

SQLite en `%APPDATA%\gestion-almacen\gestion-almacen.db`

### Tablas

- **products**: id, name, sku (unique), price, cost, stock, minStock, category, createdAt, updatedAt
- **sales**: id, date, items (JSON), total
- **sessions**: id, userId, openedAt, closedAt, expectedTotal, actualTotal, difference
- **users**: id, username, password_hash (sha256), role (owner/cashier)
- **config**: key, value (migración legacy)

### Cómo se guarda

`save()` en `database.js` hace escritura atómica: exporta la DB a buffer, escribe a `.tmp`, renombra a `.db`.

### Backup automático

Al iniciar, se copia la DB a `%APPDATA%\gestion-almacen\backups\gestion-almacen-YYYY-MM-DD.db` (una vez por día).

---

## 5. Bugs conocidos

### Bug 1: El sistema de usuarios no funciona bien
- **Síntoma**: Al crear usuarios, eliminarlos, o cambiar contraseñas, algo falla
- **Causa probable**: El `FAKE_USER` hardcodeado en `App.jsx` (línea 38) ignora el sistema de login. No hay pantalla de login real activa
- **Archivo**: `src/App.jsx:38`, `src/components/LoginScreen.jsx` (existe pero no se usa)

### Bug 2: Botón "Reiniciar todo" no funciona correctamente
- **Síntoma**: El reset no borra todo o la recarga de productos de ejemplo falla
- **Causa probable**: `handleReset` en `App.jsx` intenta re-crear productos pero puede fallar si el usuario admin fue borrado y la sesión de password verification ya no existe
- **Archivo**: `src/App.jsx` función `handleReset`, `electron/database.js` función `resetDatabase`

### Bug 3: Persistencia de datos (PARCIALMENTE RESUELTO)
- **Estado**: Los datos ahora se persisten correctamente en la DB
- **Nota**: Se verificó con logging que `initDatabase` y `save()` funcionan correctamente
- **Archivo**: `electron/database.js`

---

## 6. Bug ya resuelto: Pantalla en blanco

**Causa raíz**: `electron/preload.js` usaba `import { contextBridge, ipcRenderer } from 'electron'` (sintaxis ES module), pero Electron carga los preload scripts como CommonJS en el paquete empaquetado. Resultado: `window.api` no existía, todo el frontend fallaba silenciosamente.

**Fix**: Cambiar a `const { contextBridge, ipcRenderer } = require('electron')`

**Lección**: Los preload scripts en Electron SIEMPRE deben usar `require()`, nunca `import`. Esto aplica independientemente de `"type": "module"` en `package.json`.

---

## 7. Arquitectura IPC

```
Renderer (React) → window.api.* → ipcRenderer.invoke() → Main Process → database.js
```

Todos los canales IPC están registrados en `electron/main.js` y expuestos en `electron/preload.js`.

| Canal | Función |
|-------|---------|
| `db:getProducts` | Listar productos |
| `db:createProduct` | Crear producto |
| `db:updateProduct` | Editar producto |
| `db:deleteProduct` | Eliminar producto |
| `db:updateProductStock` | Actualizar stock por SKU |
| `db:getSales` | Listar ventas |
| `db:checkout` | Cobrar (transacción) |
| `db:getSessions` | Listar sesiones de caja |
| `db:createSession` | Abrir caja |
| `db:closeSession` | Cerrar caja |
| `db:getUsers` | Listar usuarios |
| `db:createUser` | Crear usuario |
| `db:verifyPassword` | Login |
| `db:deleteUser` | Eliminar usuario |
| `db:changePassword` | Cambiar contraseña |
| `db:backup` | Exportar DB |
| `db:restore` | Importar DB |
| `db:reset` | Borrar todo y re-crear seed |
| `db:status` | Estado de la DB (debug) |

---

## 8. Configuración de build

En `package.json` bajo `"build"`:
- `"files"`: qué archivos entran en el asar
- `"asarUnpack"`: NO usar (rompe la carga del WASM de sql.js)
- `"win.target"`: nsis (instalador) y portable (exe suelto)

---

## 9. Para el futuro

1. Activar `LoginScreen.jsx` como pantalla real de login
2. Hacer que `handleReset` funcione correctamente (verificar admin después del reset)
3. Agregar validación de permisos por rol (owner vs cashier)
4. Evaluar reemplazar `sql.js` por `better-sqlite3` (más robusto, sin WASM)
