# QuePlan --- Agenda Cultural y Turística de Santa Cruz

QuePlan es una aplicación web orientada a descubrir y explorar eventos
culturales y turísticos de Santa Cruz de la Sierra, Bolivia. El sitio
reúne eventos, categorías, búsqueda, mapas y herramientas de interacción
para usuarios y administradores.

## Características principales

-   **Cartelera de eventos:** exploración de eventos y contenido
    recomendado.
-   **Búsqueda y filtros:** búsqueda por palabras clave y ordenamiento
    de eventos.
-   **Categorías y etiquetas:** navegación por categorías y etiquetas
    asociadas.
-   **Mapa interactivo:** visualización de ubicaciones de eventos
    mediante Leaflet.
-   **Ficha de evento:** consulta de información detallada de cada
    evento.
-   **Cuentas de usuario:** registro, inicio y cierre de sesión,
    consulta de cuenta y actualización de avatar.
-   **Interacciones:** likes, comentarios y reportes de comentarios.
-   **Publicación de propuestas:** envío de propuestas de eventos para
    revisión.
-   **Administración:** panel para gestionar propuestas y reportes de la
    comunidad.

## Tecnologías

  Área                                                Tecnología
  --------------------------------------------------- ---------------------------
  Frontend                                            HTML5, CSS3, JavaScript
  Backend                                             PHP 8.2 (API)
  Base de datos                                       MySQL 8.0
  Acceso a datos                                      PDO
  Mapas                                               Leaflet
  Tipografía web                                      Montserrat (Google Fonts)
  Control de versiones                                Git / GitHub
  Hosting indicado en la configuración del proyecto   InfinityFree

> La configuración de hosting y base de datos debe adaptarse al entorno
> donde se despliegue el proyecto.

## Estructura del proyecto

``` text
Que_Plan - htdocs/
├── index.html                 # Página principal / cartelera
├── buscador.html              # Buscador de eventos
├── evento.html                # Ficha de evento
├── mapa.html                  # Mapa de eventos
├── account.html               # Cuenta del usuario
├── addevent.html              # Formulario para proponer/publicar evento
├── mission.html               # Información de la misión del proyecto
├── app.js                     # Lógica de la página principal
├── buscador.js                # Lógica del buscador
├── evento.js                  # Lógica de la ficha de evento
├── mapa.js                    # Lógica del mapa
├── account.js                 # Lógica de cuenta
├── addevent.js                # Lógica del formulario de eventos
├── css/                       # Hojas de estilo del frontend
├── likes/                     # Scripts de interacción y comentarios
├── admin/                     # Interfaz del panel administrador
└── api/
    ├── db.php                 # Conexión PDO a MySQL (configurar localmente)
    ├── api_eventos.php        # Consulta y ordenamiento de eventos
    ├── api_cuenta.php         # Registro, login, sesión y cuenta
    ├── api_likes.php          # Likes
    ├── api_comentarios.php    # Comentarios y reportes
    ├── api_etiquetas.php      # Etiquetas
    ├── api_propuestas.php     # Propuestas de eventos
    ├── api_recomendados.php   # Eventos recomendados
    ├── api_admin.php          # Funciones administrativas
    └── badwords_es.json       # Lista de palabras para moderación
```

## Requisitos

-   Servidor web compatible con PHP (por ejemplo, Apache).
-   PHP 8.2 o una versión compatible con los scripts.
-   MySQL 8.0.
-   Extensión PHP `PDO` y controlador `pdo_mysql`.
-   Navegador web moderno.
-   Conexión a Internet para recursos externos usados por la interfaz,
    como Google Fonts y los tiles del mapa de Leaflet.

## Configuración e instalación

### 1. Obtener el código

Clona el repositorio:

``` bash
git clone https://github.com/camilafgalvis/Que_Plan.git
```

Coloca los archivos del proyecto en el directorio público del servidor
web (por ejemplo, `htdocs` en XAMPP o el directorio web configurado en
Apache).

### 2. Crear la base de datos

1.  Crea una base de datos MySQL para QuePlan.
2.  Importa el script SQL del proyecto (por ejemplo, `Database.sql`)
    desde phpMyAdmin o MySQL Workbench.
3.  Verifica que las tablas se hayan creado correctamente.

**Nota:** El archivo SQL de la entrega debe mantenerse junto al paquete
de documentación o indicarse claramente dónde se encuentra. El ZIP del
frontend recibido no contiene un script SQL dentro de su estructura.

### 3. Configurar la conexión

Edita `api/db.php` y configura los valores correspondientes al entorno:

``` php
<?php
$host = 'HOST_DE_MYSQL';
$db   = 'NOMBRE_DE_BASE_DE_DATOS';
$user = 'USUARIO_DE_MYSQL';
$pass = 'CONTRASEÑA_DE_MYSQL';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
```

Mantén las credenciales fuera del repositorio público y no compartas
contraseñas reales. Usa credenciales de base de datos con los permisos
mínimos necesarios.

### 4. Ejecutar la aplicación

1.  Inicia Apache y MySQL.
2.  Abre la URL local configurada para el proyecto, por ejemplo:
    `http://localhost/Que_Plan%20-%20htdocs/`
3.  Revisa la página principal, el buscador, el mapa, las fichas de
    eventos y las secciones de cuenta.
4.  Para las funciones que requieren sesión, registra un usuario e
    inicia sesión.

Los pasos y la URL exacta pueden variar según la configuración del
servidor.

## API del proyecto

Los endpoints se encuentran dentro de `api/`. Las operaciones se
seleccionan mediante parámetros de acción y métodos HTTP según cada
módulo.

  -----------------------------------------------------------------------
  Archivo                             Responsabilidad
  ----------------------------------- -----------------------------------
  `api_eventos.php`                   Consultas y ordenamiento de eventos

  `api_cuenta.php`                    Registro, login, consulta de
                                      sesión, logout y avatar

  `api_likes.php`                     Registrar/quitar likes, consultar
                                      likes y conteos

  `api_comentarios.php`               Obtener, agregar, reportar y
                                      eliminar comentarios

  `api_etiquetas.php`                 Operaciones relacionadas con
                                      etiquetas

  `api_propuestas.php`                Gestión de propuestas de eventos

  `api_recomendados.php`              Recuperar eventos recomendados

  `api_admin.php`                     Revisión administrativa de
                                      propuestas y reportes
  -----------------------------------------------------------------------

Consulta el código de cada archivo para conocer los parámetros exactos,
permisos y respuestas de cada acción.

## Pruebas y verificación

Antes de la entrega final, se recomienda realizar y documentar pruebas
de:

-   **Funcionalidad:** carga de eventos, búsqueda, filtros,
    ordenamiento, fichas, mapa, registro/login, likes, comentarios,
    propuestas y panel administrativo.
-   **Integración:** comunicación frontend--API y conexión con MySQL.
-   **Usabilidad:** navegación, visualización adaptable y mensajes de
    validación/error.
-   **Seguridad:** validación de entradas, permisos de acciones
    protegidas, manejo de sesión y consultas preparadas.

Este README describe los módulos identificados en el código. No
constituye por sí mismo evidencia de que todas las pruebas anteriores
hayan sido ejecutadas o aprobadas. Añade aquí los resultados, casos de
prueba y evidencias reales del equipo.

## Entregables sugeridos

-   Código fuente del proyecto.
-   Script SQL de creación y/o carga de la base de datos.
-   README de instalación y uso.
-   Manual de usuario.
-   Video demostrativo.
-   Evidencias y resultados de pruebas.
-   Enlaces de entrega (Moodle, GitHub y Drive).

## Repositorio

GitHub:
[)

## Equipo

QuePlan Team

## Nota de seguridad

No publiques credenciales, claves, datos personales de usuarios ni
archivos de configuración con secretos. Si una contraseña de base de
datos fue incluida en un ZIP o repositorio compartido, cámbiala y
reemplázala por una configuración segura.
