import { app, BrowserWindow, ipcMain, dialog, Menu, shell } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'
import {
  initDatabase, getConfig, setConfig,
  getProducts, getProductById, createProduct, updateProduct, deleteProduct, updateProductStock,
  getSales, createSale, checkout, voidSale,
  getUsers, createUser, verifyPassword, deleteUser, changePassword,
  getSessions, createSession, closeSession, deleteSession,
} from './database.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

let mainWindow = null

async function createWindow() {
  const dbPath = path.join(app.getPath('userData'), 'gestion-almacen.db')
  await initDatabase(dbPath)

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }

  buildMenu(mainWindow)
}

function buildMenu(win) {
  const template = [
    {
      label: 'Archivo',
      submenu: [
        { role: 'quit', label: 'Salir' }
      ]
    },
    {
      label: 'Edición',
      submenu: [
        { role: 'undo', label: 'Deshacer' },
        { role: 'redo', label: 'Rehacer' },
        { type: 'separator' },
        { role: 'cut', label: 'Cortar' },
        { role: 'copy', label: 'Copiar' },
        { role: 'paste', label: 'Pegar' },
        { role: 'selectAll', label: 'Seleccionar todo' }
      ]
    },
    {
      label: 'Vista',
      submenu: [
        { role: 'reload', label: 'Recargar' },
        { role: 'toggleDevTools', label: 'Herramientas de desarrollo' },
        { type: 'separator' },
        { role: 'resetZoom', label: 'Restablecer zoom' },
        { role: 'zoomIn', label: 'Acercar' },
        { role: 'zoomOut', label: 'Alejar' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'Pantalla completa' }
      ]
    },
    {
      label: 'Ayuda',
      submenu: [
        {
          label: 'Manual de usuario',
          click: () => showManual(win)
        },
        {
          label: 'Acerca de Gestión Almacén',
          click: () => showAbout(win)
        }
      ]
    }
  ]
  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}

function showManual(win) {
  const manualHtml = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Manual de Usuario — Gestión Almacén</title>
<style>
  body { font-family: 'Segoe UI', sans-serif; max-width: 800px; margin: 0 auto; padding: 30px; color: #232323; background: #FAF6EE; line-height: 1.6; }
  h1 { font-size: 22px; border-bottom: 2px solid #232323; padding-bottom: 8px; }
  h2 { font-size: 17px; margin-top: 28px; color: #232323; }
  h3 { font-size: 14px; margin-top: 18px; }
  p, li { font-size: 13px; }
  code { background: #EDE8DC; padding: 2px 5px; border-radius: 3px; font-size: 12px; }
  table { width: 100%; border-collapse: collapse; margin: 10px 0; }
  th, td { border: 1px solid #ccc; padding: 6px 10px; text-align: left; font-size: 12px; }
  th { background: #EDE8DC; }
  .note { background: #FFF3CD; border-left: 4px solid #D4A017; padding: 10px; margin: 10px 0; font-size: 12px; }
  .danger { background: #F8D7DA; border-left: 4px solid #B44A2A; padding: 10px; margin: 10px 0; font-size: 12px; }
</style>
</head>
<body>

<h1>Manual de Usuario — Gestión Almacén</h1>
<p><strong>Versión:</strong> 1.0.0 | <strong>Fecha:</strong> 25/07/2026</p>

<h2>1. Primer inicio</h2>
<p>Al abrir la app por primera vez, se muestra la pantalla de <strong>login</strong>.</p>
<ul>
  <li><strong>Usuario:</strong> admin</li>
  <li><strong>Contraseña:</strong> admin</li>
</ul>
<p>Si es la primera vez, se crean automáticamente 5 productos de ejemplo. Podés eliminarlos o modificarlos desde Inventario.</p>

<h2>2. Login y sesiones</h2>
<p>Cada usuario se loguea con su usuario y contraseña. La sesión se guarda automáticamente (no hay que loguearse cada vez que se abre la app).</p>
<p>Para cambiar de usuario, hacé click en <strong>"Salir"</strong> en la barra superior y logueate con otra cuenta.</p>

<h2>3. Pestañas disponibles</h2>
<table>
  <tr><th>Pestaña</th><th>Dueño</th><th>Cajero</th></tr>
  <tr><td><strong>Venta (POS)</strong></td><td>Sí</td><td>Sí</td></tr>
  <tr><td><strong>Reponer</strong></td><td>Sí</td><td>Sí</td></tr>
  <tr><td><strong>Inventario</strong></td><td>Sí (CRUD completo)</td><td>Sí (crear producto nuevo, no puede editar ni eliminar)</td></tr>
  <tr><td><strong>Panel</strong></td><td>Sí</td><td>Sí</td></tr>
  <tr><td><strong>Caja</strong></td><td>Sí</td><td>No</td></tr>
  <tr><td><strong>Usuarios</strong></td><td>Sí</td><td>No</td></tr>
</table>

<h2>4. Venta (POS)</h2>
<h3>4.1 Buscar productos</h3>
<p>Escribí el nombre o código del producto en la barra de búsqueda. También podés filtrar por categoría usando los chips de arriba.</p>

<h3>4.2 Agregar al carrito</h3>
<p>Hacé click en un producto para agregarlo. Si ya está en el carrito, se suma 1 unidad. Controlá la cantidad con los botones + y -.</p>

<h3>4.3 Lector de código de barras</h3>
<p>Conectá un lector USB (funciona como teclado). Poné el cursor en la barra de búsqueda, escaneá el código y se agrega automáticamente al carrito.</p>

<h3>4.4 Cobrar</h3>
<ul>
  <li>Click en <strong>"Cobrar $XXX"</strong> en el panel derecho</li>
  <li>O presioná <strong>F12</strong> como atajo de teclado</li>
  <li>Se descuenta el stock y se registra la venta</li>
  <li>Cada venta queda asociada al usuario que la cobró</li>
</ul>

<h2>5. Reponer stock</h2>
<p>Desde la pestaña <strong>"Reponer"</strong> podés sumar stock a productos existentes:</p>
<ul>
  <li><strong>Por cámara:</strong> escaneá el código de barras con la cámara del celular/PC</li>
  <li><strong>Manual:</strong> tipeá el código SKU y presioná Enter</li>
  <li>Seleccioná la cantidad a sumar y confirmá</li>
</ul>

<h2>6. Inventario</h2>
<h3>6.1 Ver productos</h3>
<p>La tabla muestra todos los productos. Podés buscar por nombre o SKU, y ordenar haciendo click en las columnas (nombre, precio, stock, costo).</p>

<h3>6.2 Crear producto</h3>
<p>Click en <strong>"Nuevo producto"</strong>. Completá: nombre, SKU (código de barras), categoría, costo, precio, stock y stock mínimo. El SKU no puede estar duplicado.</p>

<h3>6.3 Editar producto</h3>
<p>Click en el ícono de lápiz en la fila del producto. Modificá lo que necesites y guardá.</p>

<h3>6.4 Eliminar producto (solo dueño)</h3>
<p>Click en el ícono de tachito. Se pide confirmación antes de borrar.</p>

<h3>6.5 Exportar a Excel</h3>
<p>Click en <strong>"Exportar"</strong> para descargar un archivo .xlsx con todo el inventario.</p>

<h2>7. Panel (Dashboard)</h2>
<ul>
  <li><strong>Ventas de hoy:</strong> total recaudado y cantidad de tickets</li>
  <li><strong>Valor en stock:</strong> valor total del inventario a costo</li>
  <li><strong>Alertas de stock bajo:</strong> productos por debajo del mínimo</li>
  <li><strong>Últimas ventas:</strong> historial con etiqueta de quién vendió</li>
</ul>

<h3>7.1 Filtrar por usuario (solo dueño)</h3>
<p>Usá el selector en la parte superior para ver las ventas de un usuario específico.</p>

<h3>7.2 Anular venta</h3>
<p>Cada venta tiene un botón ⊘ (anular). Al tocarlo:</p>
<ul>
  <li>Se pide confirmación</li>
  <li>El stock de cada producto vuelve a estar disponible</li>
  <li>La venta queda marcada como "anulada" (no se borra, queda el registro)</li>
  <li><strong>Dueño:</strong> puede anular cualquier venta</li>
  <li><strong>Cajero:</strong> solo puede anular las suyas</li>
</ul>

<h3>7.3 Exportar ventas</h3>
<p>Click en <strong>"Exportar ventas"</strong> para descargar un .xlsx con fecha, vendedor, productos y total.</p>

<h2>8. Cierre de caja (solo dueño)</h2>
<h3>8.1 Abrir caja</h3>
<p>Click en <strong>"Abrir caja"</strong>. Se registra la hora de apertura.</p>

<h3>8.2 Cerrar caja</h3>
<p>Ingresá el total de dinero contado. El sistema calcula la diferencia automáticamente entre lo esperado y lo contado.</p>

<h3>8.3 Historial</h3>
<p>Los cierres anteriores se muestran con indicador visual:</p>
<ul>
  <li><strong>Verde (ok):</strong> coinciden los totales</li>
  <li><strong>Ámbar (+):</strong> sobra dinero</li>
  <li><strong>Rojo (-):</strong> falta dinero</li>
</ul>

<h3>8.4 Borrar un cierre</h3>
<p>Cada cierre del historial tiene un botón de basura para eliminarlo.</p>

<h3>8.5 Exportar cierre a PDF</h3>
<p>Se genera un PDF con el detalle de todas las ventas de la sesión, incluyendo quién vendió cada item.</p>

<h2>9. Gestión de usuarios (solo dueño)</h2>
<ul>
  <li><strong>Crear usuario:</strong> click en "Nuevo usuario", elegí nombre, contraseña y rol (dueño o cajero)</li>
  <li><strong>Cambiar contraseña:</strong> click en el ícono de llave, ingresá la contraseña actual y la nueva</li>
  <li><strong>Eliminar usuario:</strong> click en el tachito (no podés eliminarte a vos mismo)</li>
</ul>

<h2>10. Modo oscuro</h2>
<p>El botón ☀️/🌙 en la barra superior cambia entre modo claro y oscuro. La preferencia se guarda automáticamente.</p>

<h2>11. Backup y Restore</h2>
<p><strong>Solo el dueño tiene acceso a estas funciones.</strong></p>
<ul>
  <li><strong>Exportar (↓):</strong> descarga una copia de la base de datos como archivo .db</li>
  <li><strong>Restaurar (↑):</strong> importa un archivo .db previamente exportado</li>
  <li><strong>Backup automático:</strong> al iniciar la app, se crea una copia diaria en la carpeta de backups</li>
</ul>
<div class="note"><strong>Tip:</strong> Hacé backups regularmente. El archivo de backup está en: %APPDATA%\\gestion-almacen\\backups\\</div>

<h2>12. Reiniciar el sistema (solo dueño)</h2>
<p>El botón 🗑️ en la barra superior borra TODOS los datos y crea productos de ejemplo + usuario admin/admin.</p>
<div class="danger"><strong>Peligro:</strong> Esta acción es irreversible. Se borran productos, ventas, sesiones y usuarios. Asegurate de hacer un backup antes.</div>

<h2>13. Lector de código de barras — Guía técnica</h2>

<h3>13.1 ¿Cómo funciona?</h3>
<p>El lector de código de barras USB funciona como un <strong>teclado (HID)</strong>. Cuando escanea un código, lo "tipea" en el campo que esté activo y luego envía Enter automáticamente. No necesita drivers especiales ni configuración del software.</p>

<h3>13.2 Requisitos</h3>
<ul>
  <li>Puerto USB disponible en la PC</li>
  <li>Lector configurado en modo <strong>HID / Keyboard</strong> (modo por defecto en la mayoría)</li>
  <li>Los códigos de barras deben estar cargados como SKU en el inventario</li>
</ul>

<h3>13.3 Configuración del lector</h3>
<p>La mayoría de los lectores vienen configurados en modo keyboard por defecto. Si necesitás cambiar el modo, generalmente se hace escaneando un <strong>código de configuración</strong> que viene impreso en el manual del dispositivo.</p>
<p>Modos comunes:</p>
<table>
  <tr><th>Modo</th><th>¿Funciona?</th><th>Nota</th></tr>
  <tr><td>HID / Keyboard</td><td>✅ Sí</td><td>Modo recomendado. Plug & play.</td></tr>
  <tr><td>RS-232 / Serial</td><td>❌ No</td><td>Necesita driver y configuración extra.</td></tr>
  <tr><td>USB COM</td><td>❌ No</td><td>Aparece como puerto COM, no como teclado.</td></tr>
</table>

<h3>13.4 Marcas y modelos recomendados</h3>
<table>
  <tr><th>Marca</th><th>Modelo</th><th>Precio aprox. (ARS)</th><th>Nota</th></tr>
  <tr><td><strong>Zebra</strong></td><td>LS2208 / DS2208</td><td>$25.000–50.000</td><td>Estándar en retail. Muy confiable.</td></tr>
  <tr><td><strong>Newland</strong></td><td>HR1580 / HR3280</td><td>$25.000–45.000</td><td>Buen soporte en Argentina.</td></tr>
  <tr><td><strong>Honeywell</strong></td><td>Voyager 1250g</td><td>$30.000–60.000</td><td>Calidad industrial.</td></tr>
  <tr><td><strong>Datalogic</strong></td><td>QW2520</td><td>$20.000–40.000</td><td>Buen precio/calidad.</td></tr>
</table>
<div class="note"><strong>Recomendación:</strong> Para un almacén o drugstore, un <strong>Zebra LS2208</strong> o <strong>Newland HR1580</strong> es suficiente. Se consiguen en Mercado Libre o distribuidores como DataFidelity.</div>

<h3>13.5 Uso en el sistema</h3>
<ol>
  <li>Conectá el lector por USB</li>
  <li>Abrí la pestaña <strong>"Venta"</strong></li>
  <li>Poné el cursor en la barra de búsqueda (se enfoca automáticamente)</li>
  <li>Escaneá el código de barras del producto</li>
  <li>El producto se agrega al carrito automáticamente</li>
  <li>Cobrá con F12 o el botón "Cobrar"</li>
</ol>

<h3>13.6 Solución de problemas</h3>
<table>
  <tr><th>Problema</th><th>Causa probable</th><th>Solución</th></tr>
  <tr><td>El código aparece dos veces</td><td>Lector envía Enter doble</td><td>Configurar el lector para enviar un solo Enter (ver manual)</td></tr>
  <tr><td>No se detecta el código</td><td>SKU no está en el inventario</td><td>Crear el producto primero en Inventario</td></tr>
  <tr><td>El lector no responde</td><td>Modo incorrecto o driver</td><td>Verificar que esté en modo HID/Keyboard</td></tr>
  <tr><td>Aparece "Código no encontrado"</td><td>El SKU no coincide</td><td>Verificar que el código impreso coincida con el SKU en el sistema</td></tr>
</table>

<h2>14. Atajos de teclado</h2>
<table>
  <tr><th>Tecla</th><th>Acción</th></tr>
  <tr><td>F12</td><td>Cobrar (en la pestaña Venta)</td></tr>
  <tr><td>Enter</td><td>Buscar código / Escanear código de barras</td></tr>
</table>

<h2>15. Ubicación de archivos importantes</h2>
<table>
  <tr><th>Archivo</th><th>Ubicación</th></tr>
  <tr><td>Base de datos</td><td>%APPDATA%\\gestion-almacen\\gestion-almacen.db</td></tr>
  <tr><td>Backups diarios</td><td>%APPDATA%\\gestion-almacen\\backups\\</td></tr>
  <tr><td>Ejecutable</td><td>dist-electron\\Gestión Almacén 1.0.0.exe</td></tr>
</table>

<p style="margin-top:30px; opacity:0.5; font-size:11px;">Manual de Usuario v1.0.0 — Gestión Almacén — 25/07/2026</p>

</body>
</html>`

  const manualWin = new BrowserWindow({
    width: 850,
    height: 700,
    title: 'Manual de Usuario — Gestión Almacén',
    parent: win,
    modal: false,
    webPreferences: { nodeIntegration: false, contextIsolation: true }
  })
  manualWin.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(manualHtml)}`)
}

function showAbout(win) {
  const aboutHtml = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Acerca de</title>
<style>
  body { font-family: 'Segoe UI', sans-serif; max-width: 420px; margin: 0 auto; padding: 40px 30px; color: #232323; background: #FAF6EE; text-align: center; line-height: 1.6; }
  .logo { width: 64px; height: 64px; background: #232323; border-radius: 16px; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; }
  .logo span { color: #FAF6EE; font-size: 28px; font-weight: bold; }
  h1 { font-size: 20px; margin: 0 0 4px; }
  .version { font-size: 12px; opacity: 0.5; margin-bottom: 24px; }
  .card { background: #EDE8DC; border-radius: 8px; padding: 20px; margin: 16px 0; text-align: left; }
  .card p { margin: 4px 0; font-size: 13px; }
  .card .label { font-size: 11px; text-transform: uppercase; opacity: 0.5; }
  .card .value { font-weight: 600; }
  a { color: #232323; }
  .footer { margin-top: 24px; font-size: 11px; opacity: 0.4; }
</style>
</head>
<body>

<div class="logo"><span>M</span></div>
<h1>Gestión Almacén</h1>
<div class="version">Versión 1.0.0</div>

<div class="card">
  <p class="label">Desarrollado por</p>
  <p class="value">Luis Daniel Gomez</p>
</div>

<div class="card">
  <p class="label">Contacto</p>
  <p class="value"><a href="mailto:bytefix.tucuman@gmail.com">bytefix.tucuman@gmail.com</a></p>
</div>

<div class="card">
  <p class="label">Stack</p>
  <p>React 18 + Electron 33 + SQLite</p>
</div>

<div class="footer">© 2026 Luis Daniel Gomez — Todos los derechos reservados</div>

</body>
</html>`

  const aboutWin = new BrowserWindow({
    width: 420,
    height: 420,
    title: 'Acerca de Gestión Almacén',
    parent: win,
    modal: true,
    resizable: false,
    webPreferences: { nodeIntegration: false, contextIsolation: true }
  })
  aboutWin.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(aboutHtml)}`)
}

// ── Config ──
ipcMain.handle('db:get', async (_event, key) => getConfig(key))
ipcMain.handle('db:set', async (_event, key, value) => { await setConfig(key, value); return true })

// ── Products ──
ipcMain.handle('db:getProducts', async () => getProducts())
ipcMain.handle('db:getProductById', async (_event, id) => getProductById(id))
ipcMain.handle('db:createProduct', async (_event, data) => createProduct(data))
ipcMain.handle('db:updateProduct', async (_event, id, data) => updateProduct(id, data))
ipcMain.handle('db:deleteProduct', async (_event, id) => { await deleteProduct(id) })
ipcMain.handle('db:updateProductStock', async (_event, sku, delta) => updateProductStock(sku, delta))

// ── Sales ──
ipcMain.handle('db:getSales', async () => getSales())
ipcMain.handle('db:createSale', async (_event, data) => createSale(data))
ipcMain.handle('db:checkout', async (_event, cart, total, user) => checkout(cart, total, user))
ipcMain.handle('db:voidSale', async (_event, saleId) => voidSale(saleId))

// ── Users (FASE 2) ──
ipcMain.handle('db:getUsers', async () => getUsers())
ipcMain.handle('db:createUser', async (_event, data) => createUser(data))
ipcMain.handle('db:verifyPassword', async (_event, username, password) => {
  try {
    return await verifyPassword(username, password)
  } catch (err) {
    console.error('verifyPassword error:', err)
    throw err
  }
})
ipcMain.handle('db:deleteUser', async (_event, id) => { await deleteUser(id) })
ipcMain.handle('db:changePassword', async (_event, id, currentPassword, newPassword) => changePassword(id, currentPassword, newPassword))

// ── Sessions (FASE 3) ──
ipcMain.handle('db:getSessions', async () => getSessions())
ipcMain.handle('db:createSession', async (_event, data) => createSession(data))
ipcMain.handle('db:closeSession', async (_event, id, data) => { await closeSession(id, data) })
ipcMain.handle('db:deleteSession', async (_event, id) => { await deleteSession(id) })

// ── Reset ──
ipcMain.handle('db:reset', async () => {
  const { resetDatabase } = await import('./database.js')
  await resetDatabase()
  return true
})

// ── Debug / Status ──
ipcMain.handle('db:status', async () => {
  const { getDbStatus } = await import('./database.js')
  return getDbStatus()
})

// ── Backup / Restore ──
ipcMain.handle('db:backup', async () => {
  const { filePath: dest } = await dialog.showSaveDialog(mainWindow, {
    defaultPath: `gestion-almacen-backup-${new Date().toISOString().slice(0, 10)}.db`,
    filters: [{ name: 'Database', extensions: ['db'] }],
  })
  if (!dest) return
  const { getDbPath } = await import('./database.js')
  const src = await getDbPath()
  const fs = await import('fs')
  fs.copyFileSync(src, dest)
})

ipcMain.handle('db:restore', async () => {
  const { filePaths } = await dialog.showOpenDialog(mainWindow, {
    filters: [{ name: 'Database', extensions: ['db'] }],
    properties: ['openFile'],
  })
  if (!filePaths || filePaths.length === 0) return
  const { getDbPath } = await import('./database.js')
  const dest = await getDbPath()
  const fs = await import('fs')
  fs.copyFileSync(filePaths[0], dest)
})

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
