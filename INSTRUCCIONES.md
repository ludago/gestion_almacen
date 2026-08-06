# Gestión Almacén — Ejecutable Portable

## ¿Qué es?
Sistema de punto de venta (POS) para almacén / drugstore.
Todo funciona **100% local** en la PC, sin internet, sin navegador.

## Requisitos
- Windows 10 o superior (64 bits)
- No necesita instalación ni permisos de administrador

## Cómo usar

### 1. Llevar el .exe a cualquier PC
El archivo **`Gestión Almacén 1.0.0.exe`** es portátil:
- Copialo a un USB
- Lleváselo al negocio
- Ejecutalo con doble clic en cualquier PC o notebook

### 2. Primera ejecución
- Al abrirlo por primera vez, se crea automáticamente una base de datos SQLite en la carpeta del usuario (`AppData\Roaming\gestion-almacen`)
- Se cargan 5 productos de ejemplo
- Usuario por defecto: `admin` / `admin`

### 3. Pantallas

| Botón | Descripción |
|-------|-------------|
| **Venta** | Pantalla principal POS. Buscá productos, escaneá códigos de barras, agregá al ticket y cobrá |
| **Reponer** | Escaneá o tipeá código de barras para sumar stock (solo dueño) |
| **Inventario** | Ver, agregar, editar y eliminar productos. Exportar a Excel |
| **Panel** | Resumen de ventas del día, valor del stock, alertas de stock bajo. Exportar ventas a Excel |
| **Caja** | Apertura y cierre de caja. Lleva el control de las ventas entre apertura y cierre |
| **Usuarios** | Administrar usuarios del sistema (solo dueño) |

### 4. Hacer una venta
1. Ir a **Venta**
2. Buscar un producto (o escanear código de barras)
3. Tocar el producto para agregarlo al ticket
4. Ajustar cantidades con +/- si es necesario
5. Tocar **Cobrar** (o presionar **F12**)
6. El stock se descuenta automáticamente

### 5. Usar la Caja (opcional)
La función **Caja** permite llevar un control del dinero:
1. Ir a **Caja**
2. Tocar **Abrir caja** (registra la hora de apertura)
3. Hacer ventas normalmente en **Venta**
4. Volver a **Caja** y tocar **Cerrar caja**
5. Ingresar el dinero real que hay en la caja
6. El sistema calcula la diferencia contra lo esperado

No es obligatorio usar Caja — las ventas funcionan igual sin abrir caja.

### 6. Backup y Restore
Los botones de exportar/importar (arriba a la derecha, íconos de descarga/subida) permiten:
- **Exportar**: guardar una copia de la base de datos
- **Restaurar**: recuperar una copia guardada

### 7. Datos técnicos
- Motor de base de datos: SQLite (local, embebido en el .exe)
- Los datos se guardan en: `%APPDATA%\gestion-almacen\gestion-almacen.db`
- El .exe NO necesita conexión a internet
- No se envía ningún dato a servidores externos

### 8. Base de datos — ¿se puede corromper?

El sistema usa **SQLite**, el motor de base de datos más usado del mundo (lo usan Chrome, Firefox, Android, iOS). La probabilidad de corrupción es **muy baja**, pero no cero (como con cualquier software).

#### Medidas de protección incorporadas:

1. **Escritura atómica** — Al guardar, primero escribe un archivo `.tmp` y luego lo renombra. Si la app se cierra a mitad de una escritura, el archivo original queda intacto.

2. **Recuperación automática** — Si el archivo principal está dañado, la app intenta restaurar desde el `.tmp`. Si tampoco funciona, crea una base nueva desde cero.

3. **Backup automático diario** — Cada día, al abrir la app, se genera una copia de seguridad en:
   `%APPDATA%\gestion-almacen\backups\gestion-almacen-YYYY-MM-DD.db`

4. **Exportación manual** — Usar el botón de exportar (ícono de descarga ⬇️ arriba a la derecha) para guardar una copia en cualquier momento.

#### Si aún así se pierde todo:
Si la DB se corrompe y no se puede recuperar, la app crea una base nueva automáticamente. Podés restaurar desde:
- **Backup diario**: ir a `%APPDATA%\gestion-almacen\backups\`, copiar el archivo más reciente y reemplazar `%APPDATA%\gestion-almacen\gestion-almacen.db`
- **Exportación manual**: usar el botón de restaurar (ícono de subida ⬆️)

**Recomendación**: cada tanto, exportar la base y guardar esa copia en el USB o en otro lado. Son archivos chicos (pesan kb).

### 9. Solución de problemas
| Problema | Posible solución |
|----------|-----------------|
| "Error al exportar/importar" | Usar la función de backup en la misma PC donde se crearon los datos |
| Error al abrir caja | Revisar que no haya otra instancia de la app abierta. Cerrar y volver a abrir |
| No se ve la cámara para escanear | Usar el modo "A mano" en la pantalla Reponer |
| El .exe no abre | Asegurarse de tener Windows 64 bits. Ejecutar como administrador si es necesario |
