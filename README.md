# Clínica veterinaria Carlitos & Snoopy

Aplicación de **página única (SPA)** en **HTML + Bootstrap 5 + JavaScript**, con un backend
en **PHP** que devuelve JSON y una base de datos **MySQL**, para gestionar una clínica
veterinaria: propietarios, mascotas, veterinarios y citas, con sus tablas auxiliares (tipos de
socio, especies, especialidades y servicios).

Es la misma aplicación de la práctica UD1 PHP (la versión anterior, con una página PHP por
operación, está en el historial de git), rehecha como SPA: hay un solo `index.html` y todo lo
demás se hace con JavaScript pidiendo los datos al servidor con `fetch`.

## Enlaces

| | |
|---|---|
| **GitHub** | https://github.com/AlvFerMon/bootstrap |
| **Alojamiento web** | https://bootstrap-psi-plum.vercel.app |

## Grupo y entidades

| Alumno | Entidad de la que es responsable |
|---|---|
| _Nombre y apellidos_ | Propietarios (+ tipos de socio) |
| _Nombre y apellidos_ | Mascotas (+ especies) |
| _Nombre y apellidos_ | Veterinarios (+ especialidades) |
| _Nombre y apellidos_ | Citas (+ servicios) |

## Conexión a la base de datos

### En local (MySQL): la que se entrega en `sql/backup.sql`

| Dato | Valor |
|---|---|
| Servidor | `localhost` (con Docker: `db`, puerto `3307` desde el equipo) |
| Base de datos | `clinica_veterinaria` |
| Usuario | `clinica` |
| Contraseña | `clinica` |
| Usuario administrador (phpMyAdmin) | `root` / `root` |

Los valores se leen en `config.php` desde variables de entorno (`MYSQL_*` o `DB_*`) y, si no
existen, se usan los de la tabla.

### En el alojamiento (Vercel + Supabase)

Vercel no ofrece MySQL, así que la versión publicada usa la misma base de datos traducida a
PostgreSQL en Supabase (`supabase/schema.sql`, con los mismos datos). El código es el mismo:
solo cambia el driver de PDO según las variables de entorno de Vercel.

| Variable | Valor |
|---|---|
| `DB_DRIVER` | `pgsql` |
| `DB_HOST` | `aws-0-eu-west-1.pooler.supabase.com` |
| `DB_PORT` | `6543` |
| `DB_NAME` | `postgres` |
| `DB_USER` | `postgres.iyettsidquvnhvozwqym` |
| `DB_PASSWORD` | contraseña de la base de datos de Supabase (no se publica) |
| `SUPABASE_URL` | `https://iyettsidquvnhvozwqym.supabase.co` |
| `SUPABASE_SERVICE_KEY` | clave `service_role` de Supabase (no se publica) |

En Vercel el disco es de solo lectura, por eso las imágenes que se suben desde los formularios
se guardan en el bucket público `imagenes` de Supabase Storage. En local se guardan en
`img/subidas/`.

## Estructura

```
www/
├── index.html            la única página: menú, formularios ocultos (d-none) y capas de resultados
├── listado.html          listado para imprimir (se abre con open() y usa window.opener)
├── js/
│   ├── ajax.js           peticionGET() y peticionPOST() con fetch
│   ├── objetos.js        clases de las entidades (Propietario, Mascota, Veterinario, Cita,
│   │                     TipoSocio, Especie, Especialidad, Servicio), clase gestora Clinica
│   │                     y utilidades de formato
│   └── codigo.js         programa principal: registro de eventos, mostrar/ocultar
│                         formularios, procesar y validar cada operación
├── css/app.css           estilos propios
├── backend/              API en PHP: cada script responde { ok, datos, mensaje } en JSON
│   ├── config.php        responder(), tabla_pedida() y carga de la conexión
│   ├── get_tablas.php    definición de las tablas (campos, búsquedas, filtros)
│   ├── get_resumen.php   totales y próximas citas (página de inicio)
│   ├── get_opciones.php  opciones de los desplegables
│   ├── get_listado.php   listado sin parametrizar
│   ├── get_filtrado.php  listado parametrizado
│   ├── buscar.php        búsqueda por un campo relevante
│   ├── get_registro.php  un registro (por id o por clave alternativa) y sus dependencias
│   ├── alta.php          alta (datos en JSON + imagen)
│   ├── modificar.php     modificación (imagen opcional)
│   └── borrar.php        borrado
├── config.php            conexión a la base de datos (MySQL o PostgreSQL)
├── inc/
│   ├── tablas.php        definición de las tablas (la usan backend y frontend)
│   └── funciones.php     consultas, validación en servidor e imágenes
├── img/                  imágenes de ejemplo de cada registro (img/<tabla>/<id>.png)
└── sql/
    ├── backup.sql        estructura, relaciones y datos (≥ 10 registros por tabla)
    └── diagrama_ER.png   diagrama E-R generado con el diseñador de phpMyAdmin
api/index.php             punto de entrada de los scripts PHP en Vercel
supabase/schema.sql       la misma base de datos en PostgreSQL
docker-compose.yml        entorno local: Apache + PHP 8.3, MySQL 8 y phpMyAdmin
```

### Cómo funciona

1. Al cargar `index.html`, `codigo.js` crea el objeto `oClinica` (clase `Clinica`) y pide al
   servidor la definición de las tablas (`get_tablas.php`).
2. Las opciones del menú llevan `data-tabla` y `data-op`. Al pulsarlas, `mostrarFormulario()`
   oculta todo (`ocultarFormularios()`), pinta la cabecera de la tabla y muestra el formulario
   de esa operación, generando sus campos según la tabla.
3. Al enviar un formulario se valida en el navegador (`validarRegistro()`, `validarBuscar()`...)
   y se llama a un método de `oClinica` (`alta()`, `modificar()`, `buscar()`...), que hace la
   petición con `peticionGET()` / `peticionPOST()`.
4. El backend vuelve a validar los datos, consulta la base de datos y responde
   `{ ok, datos, mensaje }`. El frontend muestra el resultado (tabla, ficha o mensaje) sin
   recargar la página.

En el alta y la modificación se crea un objeto de la clase de la entidad
(`new Mascota({...})`, `new Cita({...})`...) y se envía con `JSON.stringify` en el parámetro
`registro`, junto con la imagen en un `FormData`.

## Base de datos

8 tablas relacionadas 1:N. Todas tienen PK entera autoincrementada, un número que no es PK
ni FK, una cadena de texto, un booleano, una fecha y la ruta de su imagen.

```
tipos_socio    1 ──< N propietarios
propietarios   1 ──< N mascotas       >── 1 especies
especialidades 1 ──< N veterinarios
mascotas       1 ──< N citas
veterinarios   1 ──< N citas
servicios      1 ──< N citas
```

![Diagrama E-R](www/sql/diagrama_ER.png)

## Funcionalidades (para cada tabla)

- **Alta**: formulario con desplegables cargados de la base de datos, validación en el
  navegador y en el servidor (DNI con letra, correos, rangos, fechas, campos únicos...) e
  imagen obligatoria con vista previa. Los errores del servidor se marcan en el campo.
- **Consulta**: búsqueda por un campo relevante (DNI, apellidos, nº de chip, nº de colegiado,
  fecha de la cita...) y ficha con todos los datos y accesos a los registros relacionados.
- **Modificación**: primero se busca el registro y después se edita; la imagen es opcional
  (si no se elige se conserva la actual).
- **Borrado**: por clave primaria, por otro campo único (DNI, nº de colegiado, nº de chip,
  nombre) o eligiéndolo en una lista. Antes de borrar se pide confirmación y se avisa si hay
  registros que dependen de él.
- **Listado completo** con la imagen de cada registro y versión para imprimir en otra ventana.
- **Listado con filtros**: texto, desplegables, sí/no y rangos de números o fechas.

## Cómo ejecutarlo en local

### Con Docker

```bash
cp .env.example .env
docker compose up -d
```

- Aplicación: http://localhost:8080
- phpMyAdmin: http://localhost:8081

La primera vez MySQL importa automáticamente `www/sql/backup.sql`. Para volver a cargar los
datos: `docker compose down -v && docker compose up -d`.

### Con XAMPP / WAMP

1. Copiar el contenido de `www/` a `htdocs/clinica`.
2. Importar `sql/backup.sql` en phpMyAdmin (crea la base de datos `clinica_veterinaria`).
3. Crear el usuario `clinica` / `clinica` con permisos sobre esa base de datos, o cambiar
   los valores por defecto de `config.php`.
4. Abrir http://localhost/clinica.

Requisitos: PHP 8.1 o superior con `pdo_mysql` y `mbstring` (y `curl` si se usa Supabase Storage).
La aplicación se abre desde el servidor (http://...), no con doble clic en `index.html`,
porque necesita el backend PHP.
La carpeta `img/` debe tener permisos de escritura para guardar las imágenes subidas.
