# ZENTRA HOME - Tienda virtual de electrodomésticos

Proyecto académico (IDAT, EFSRT). Tienda en línea con catálogo, registro de clientes, pedidos con código de rastreo y panel de administración.

> [!IMPORTANT]
> **Antes de empezar, instalar:** **XAMPP 8.3 o superior, Composer y Node.js** (ver [Requisitos previos](#requisitos-previos)).

> [!CAUTION]
> **LEER ANTES DE EJECUTAR: ERRORES MÁS COMUNES**
>
> 🎥 [Video de demostración y corrección de errores](https://youtu.be/uV9BKjpKs6A)
>
> **1. La extensión `zip` de PHP está desactivada**
>
> En algunas versiones de XAMPP la extensión `zip` de PHP viene **desactivada**. Composer la necesita para instalar las librerías del back-end. Si está desactivada:
>
> - `composer install` **falla** (suele decir *"The zip extension and unzip/7z commands are both missing"*).
> - **No se crea la carpeta `vendor`** dentro de `zentra-api`.
> - La base de datos `zentra_home` **queda vacía, sin tablas**.
> - **No se puede entrar al panel de administrador.**
>
> **Cómo corregirlo (una sola vez por computadora):**
>
> 1. Abrir el archivo `php.ini` de XAMPP, normalmente `C:\xampp\php\php.ini`, con el Bloc de notas.
> 2. Buscar con Ctrl + F la línea `;extension=zip`.
> 3. **Quitarle el punto y coma (`;`) del inicio**, para que quede `extension=zip`, y guardar el archivo.
> 4. Cerrar la ventana negra del `.bat` y volver a ejecutar `instalar-back.bat`.
>
> Para confirmar que quedó activa, en CMD: `php -m | findstr /i zip` debe mostrar la palabra `zip`.
>
> **2. Error al extraer el ZIP: "ruta de acceso demasiado larga" (0x80010135)**
>
> **Extraer el ZIP en una carpeta corta, por ejemplo `C:\ZentraHome`.** Si se extrae en una carpeta larga, Windows muestra este error. Si aparece, **cancelar y extraer en `C:\ZentraHome`. NO presionar "Omitir"**, porque faltarían archivos.
>
> **3. Ejecutar el `.bat` desde dentro del ZIP**
>
> **No ejecutar los `.bat` desde dentro del ZIP. Primero extraer todo.**
>
> **4. La base de datos antigua impide cargar la nueva**
>
> Si ya probaste una **versión anterior** del proyecto en esa computadora, la base `zentra_home` ya existe con datos viejos. `instalar-back.bat` **solo importa el respaldo** `database\zentra_home.sql` cuando la base está **vacía**. Si ya tiene tablas, **no la toca** (muestra *"La base ya tiene datos: NO se toca"*) y se siguen viendo los datos antiguos.
>
> **Cómo corregirlo (borra la base antigua y carga la nueva):**
>
> 1. En XAMPP, **Start** en **MySQL**. Cerrar la ventana negra del back-end si hay una abierta.
> 2. Entrar a la carpeta `zentra-api`, escribir `cmd` en la barra de direcciones y pulsar Enter.
> 3. Ejecutar: `instalar-back.bat reset`
> 4. Cuando lo pida, escribir **SI** y pulsar Enter.
>
> **Atención:** esto **borra todo** lo que haya en la base `zentra_home` (pedidos y clientes de prueba) y la reemplaza por el respaldo nuevo. Hay una guía más detallada en [Veo datos antiguos o faltan productos](#veo-datos-antiguos-o-faltan-productos).

## Arranque rápido (resumen)

1. Tener instalados **XAMPP, Composer y Node.js** (ver [Requisitos previos](#requisitos-previos)).
2. Descargar el proyecto y **extraerlo en una carpeta corta**, por ejemplo `C:\ZentraHome`.
3. En XAMPP, **Start en MySQL y Apache**. Luego doble clic en **`zentra-api\instalar-back.bat`** (arranca el back-end).
4. Doble clic en **`zentra-home\iniciar-front.bat`** (arranca el front-end) y abrir <http://localhost:5173>.
5. *Si ya habías probado una versión anterior y ves datos viejos*, ver el punto **4** del recuadro rojo.

## Arquitectura

```
React (front)  ->  API REST en Laravel (back)  ->  MySQL (base de datos)
```

| Carpeta | Contenido | Tecnología |
|---|---|---|
| `zentra-home` | Tienda y panel admin | React 19 + Vite |
| `zentra-api` | API REST y base de datos | Laravel 13 + Sanctum |
| Base de datos `zentra_home` | Datos del sistema | MySQL / MariaDB (XAMPP) |

## Requisitos previos

- **Windows** con conexión a internet (para instalar las librerías).
- **XAMPP** instalado en `C:\xampp` (ruta por defecto), con **PHP 8.3 o superior**. Incluye MySQL y phpMyAdmin. Probado con PHP 8.3.36; también debería funcionar con 8.4 y 8.5.
- **Extensión `zip` de PHP activada** (ver el recuadro rojo del inicio).
- **Composer**: <https://getcomposer.org/download/>
- **Node.js 20.19 o superior**: <https://nodejs.org>
- `php`, `composer` y `node` deben reconocerse en CMD.

Para comprobarlo, abrir CMD y ejecutar estos comandos. Cada uno debe responder sin error:

```
php -v
composer -V
node -v
php -m | findstr /i zip
```

El último debe mostrar la palabra **zip**. Si no muestra nada, seguir los pasos del recuadro rojo del inicio.

## Descargar el proyecto

**Opción A: ZIP.** Entrar a <https://github.com/RenzoEnmanuel/zentra-home>, botón verde **Code**, **Download ZIP**, y extraer en una carpeta corta.

**Opción B: `git clone`** (necesita Git instalado). En CMD:

```
cd /d C:\
git clone https://github.com/RenzoEnmanuel/zentra-home.git ZentraHome
```

Con esta opción las carpetas quedan en `C:\ZentraHome`, sin la carpeta `zentra-home-main`, y no aparece el error de ruta larga.

## Cómo arrancar el proyecto con los `.bat` (paso a paso)

1. Abrir **XAMPP** y presionar **Start** en **MySQL**. Dejarlo encendido mientras se use el proyecto.
2. Entrar a la carpeta **`zentra-api`** y hacer **doble clic** en **`instalar-back.bat`**. Crea la base de datos, carga las tablas y los datos del respaldo (productos y usuario admin) y arranca el back-end. **No cerrar esa ventana**: es el servidor del back-end.
3. **Comprobar que salió bien:** la ventana debe terminar con `Server running on [http://127.0.0.1:8000]` y debe existir la carpeta `vendor` dentro de `zentra-api`. Si aparecen errores antes de eso, volver al **recuadro rojo del inicio**.
4. Entrar a la carpeta **`zentra-home`** y hacer **doble clic** en **`iniciar-front.bat`**. Instala las librerías del front-end y lo arranca. **No cerrar esa ventana**: es el servidor del front-end.
5. Abrir <http://localhost:5173> en el navegador.
6. *(Opcional)* Para ver la base de datos, encender también **Apache** en XAMPP y abrir <http://localhost/phpmyadmin>.

Siempre se necesitan **las dos ventanas negras abiertas** (back y front) mientras se usa la tienda.

## Instalación manual

Primero crear la base vacía `zentra_home` en phpMyAdmin (pestaña **Bases de datos**, cotejamiento `utf8mb4_unicode_ci`).

**Cargar los datos:** en phpMyAdmin, elegir `zentra_home`, pestaña **Importar** y seleccionar el archivo `zentra-api\database\zentra_home.sql`. Esto crea las tablas, los productos y el usuario admin.

Back-end (en la carpeta `zentra-api`):

```
copy .env.example .env
composer install
php artisan key:generate
php artisan serve
```

Front-end (en la carpeta `zentra-home`):

```
npm install
npm run dev
```

## Usuarios de prueba

| Rol | Usuario | Contraseña |
|---|---|---|
| Administrador | `admin` (o `admin@zentra.com`) | `admin123` |
| Cliente | Se crea desde "Iniciar sesión" -> "Regístrate" | La que elija |

## Qué funciona con la base de datos real

- Catálogo de productos por categorías (lee de MySQL; el stock se refleja en tiempo real).
- Registro, inicio y cierre de sesión con tokens (Laravel Sanctum). Contraseñas cifradas con bcrypt.
- Compra: crea el pedido, calcula precios desde la base, descuenta stock en una transacción y genera el código `ZH-2026-0001`.
- Rastreo de pedido por código.
- Panel admin: inicio de sesión con rol, lista de pedidos reales y cambio de estado (Registrado, En proceso, Despachado, Entregado).

## Prototipo con datos simulados (siguiente etapa)

- Panel admin: pantalla Resumen (gráficos y totales).
- Panel admin: crear, editar y desactivar productos (hoy solo en memoria).
- Panel admin: módulo Clientes.

## Endpoints principales

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/api/productos`, `/api/productos/{id}`, `/api/categorias` | Público |
| POST | `/api/register`, `/api/login` | Público |
| POST | `/api/logout` | Cliente con token |
| POST | `/api/pedidos` | Cliente con token |
| GET | `/api/pedidos/{codigo}` | Público |
| GET | `/api/admin/pedidos` | Solo admin |
| PATCH | `/api/admin/pedidos/{codigo}` | Solo admin |

## Base de datos

Tablas del sistema: `categorias`, `productos`, `clientes` (con campo `rol`), `pedidos`, `detalle_pedidos`, `resenas` y `personal_access_tokens`. Se crean con migraciones de Laravel (`database/migrations`). El respaldo completo con datos está en `zentra-api/database/zentra_home.sql`.

## Otros problemas comunes

### Veo datos antiguos o faltan productos

**Qué pasa:** `instalar-back.bat` solo carga `database\zentra_home.sql` si la base `zentra_home` **no tiene tablas**. Si en esa computadora ya existía una base de una versión anterior, el instalador la conserva y solo aplica migraciones. Por eso se siguen viendo los datos viejos y no los nuevos.

**Solución 1 (recomendada): reset desde el instalador**

1. En XAMPP, **Start** en **MySQL**. Cerrar la ventana negra del back-end si está abierta.
2. Entrar a la carpeta `zentra-api`, escribir `cmd` en la barra de direcciones y pulsar Enter.
3. Ejecutar:

   ```
   instalar-back.bat reset
   ```

4. Escribir **SI** cuando lo pida. El instalador borra la base, la crea de nuevo, importa el respaldo y arranca el servidor. **No cerrar esa ventana.**

**Solución 2: borrar la base a mano en phpMyAdmin**

1. En XAMPP, **Start** en **MySQL** y **Apache**.
2. Abrir <http://localhost/phpmyadmin> y hacer clic en `zentra_home` (columna izquierda).
3. Pestaña **Operaciones**, bajar hasta **Eliminar la base de datos (DROP)** y confirmar.
4. Pestaña **Bases de datos**, crear una base llamada `zentra_home` con cotejamiento `utf8mb4_unicode_ci`.
5. Ejecutar **`zentra-api\instalar-back.bat`**. Como la base ahora está vacía, importa el respaldo automáticamente. *(También se puede importar a mano: elegir `zentra_home`, pestaña **Importar**, archivo `zentra-api\database\zentra_home.sql`.)*

**Cómo comprobar que quedó bien:** en phpMyAdmin, abrir la tabla `productos` y verificar que aparecen los productos del respaldo nuevo.

> [!WARNING]
> Borrar la base elimina todos sus datos (clientes y pedidos de prueba). Si hace falta conservarlos, usar antes **Exportar** en phpMyAdmin.

### Activé `zip` pero la base sigue vacía

Volver a ejecutar `instalar-back.bat`. Si no funciona, en la carpeta `zentra-api` ejecutar:

```
composer install
php artisan key:generate
```

Y luego cargar los datos importando `database\zentra_home.sql` en phpMyAdmin (ver **Instalación manual**).

### "php" / "composer" / "npm" no se reconoce como un comando

El programa no está instalado o Windows no lo encuentra. Instalarlo (ver Requisitos), **cerrar la ventana negra y abrir una nueva**.

Si es `php` y XAMPP ya está instalado, agregarlo al PATH de Windows:

1. Buscar en Inicio "Editar las variables de entorno del sistema".
2. **Variables de entorno**, seleccionar **Path** (usuario), **Editar**, **Nuevo**.
3. Escribir `C:\xampp\php` y aceptar todo.
4. Abrir una ventana negra nueva y comprobar con `php -v`.

### Composer dice que la versión de PHP no es compatible

El proyecto necesita **PHP 8.3 o superior**. Revisar con `php -v` y actualizar XAMPP si es menor.

### Windows muestra un aviso al abrir el `.bat` ("Windows protegió su equipo")

El archivo viene de internet. Hacer clic en **Más información** y luego **Ejecutar de todas formas**. También se puede evitar con clic derecho al ZIP, **Propiedades**, marcar **Desbloquear** y extraer después. Si un antivirus lo bloquea, usar la **Instalación manual**.

### No se encontró XAMPP en `C:\xampp`

El `.bat` busca MySQL en `C:\xampp`. Si XAMPP está en otra carpeta, crear la base `zentra_home` en phpMyAdmin y usar la **Instalación manual**.

### El puerto 8000 o 5173 está ocupado

Hay una ventana vieja del back o del front abierta. Cerrar todas las ventanas negras anteriores y volver a ejecutar.

### La tienda abre pero no se ven productos

El back-end tiene que estar encendido: la ventana de `instalar-back.bat` debe seguir abierta. Probar <http://127.0.0.1:8000/api/productos> en el navegador. Si el back está encendido y siguen sin verse, o se ven datos viejos, revisar [Veo datos antiguos o faltan productos](#veo-datos-antiguos-o-faltan-productos).

### No puedo entrar como administrador

Si las tablas existen pero falta el admin, en la carpeta `zentra-api` ejecutar:

```
php artisan db:seed --class=AdminSeeder
```

## Tarjetas de prueba

Usar con cualquier fecha futura (MM/AA) y CVV `123`.

| Resultado | Número de tarjeta |
|---|---|
| Pago aprobado | `4111 1111 1111 1111` |
| Rechazada por fondos insuficientes | `4000 0000 0000 9995` |


