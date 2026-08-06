# Errores Conocidos — Gestión Almacén

**Última actualización:** 25/07/2026

---

## Estado actual: TODOS LOS BUGS RESUELTOS

### ✅ Bug 1: Login no funcionaba
- **Causa:** `FAKE_USER` hardcodeado en `App.jsx` ignoraba el sistema real de login
- **Fix:** Se eliminó `FAKE_USER`, se activó `LoginScreen.jsx`, se agregó persistencia de sesión en `localStorage`
- **Fecha resolución:** 25/07/2026

### ✅ Bug 2: Botón "Reiniciar todo" no funcionaba
- **Causa 1:** `prompt()` nativo bloqueado por Electron con `contextIsolation: true`
- **Causa 2:** Después del reset, no se re-creaba el usuario admin
- **Fix:** Se reemplazó `prompt()`/`confirm()` por modal React (`ResetModal`). Después del reset se llama `createUser()` para re-crear admin/admin
- **Fecha resolución:** 25/07/2026

### ✅ Bug 3: Persistencia de datos
- **Estado:** Resuelto. `initDatabase()` y `save()` funcionan correctamente
- **Verificación:** Test script `npm run test:db` pasa todos los tests

### ✅ Bug 4: Pantalla en blanco
- **Causa:** `preload.js` usaba `import` en vez de `require()`
- **Fix:** Cambiar a `const { contextBridge, ipcRenderer } = require('electron')`
- **Lección:** Los preload scripts en Electron SIEMPRE usan `require()`

---

## Errores anteriores ya resueltos (23/07/2026)

1. **WASM de sql.js en asar** — el `.wasm` no se podía cargar desde dentro del `app.asar`. Fix: `asarUnpack` en package.json (aunque ahora NO se usa con la versión actual)
2. **`save()` ocultaba errores** — el `catch` capturaba todo silenciosamente. Fix: propagar errores con mensajes descriptivos
3. **Corruption recovery** — si el `.db` está corrupto, se renombra a `.corrupted` y se arranca fresco

---

## Si algo falla en el .exe

| Mensaje de error | Causa probable |
|-----------------|----------------|
| `save: db or dbPath is null` | `initDatabase()` no se ejecutó |
| `save: db.export() returned empty` | DB corrupta o bug de sql.js |
| `ENOENT` | Directorio de la DB no existe |
| `EACCES` | Sin permisos de escritura en `%APPDATA%` |
| `EBUSY` | Otro proceso bloquea el archivo |

---

## Archivos involucrados en fixes

| Archivo | Rol |
|---------|-----|
| `electron/main.js` | Handlers IPC, incluye voidSale, deleteSession |
| `electron/preload.js` | Bridge window.api (require, NO import) |
| `electron/database.js` | CRUD, checkout, voidSale, resetDatabase, migrations |
| `src/App.jsx` | Login, ResetModal, handleVoidSale, handlers |
| `src/components/LoginScreen.jsx` | Pantalla de login activa |
| `src/components/DashboardTab.jsx` | Anular ventas, filtro por usuario |
| `src/components/CashRegisterTab.jsx` | Borrar cierres del historial |
| `package.json` | Scripts de build |

---

## Cómo compilar

```powershell
# Frontend
node node_modules/vite/bin/vite.js build

# .exe portable
node node_modules/electron-builder/cli.js --win portable

# Test DB
npm run test:db
```
