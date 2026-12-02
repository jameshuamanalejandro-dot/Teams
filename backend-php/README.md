# UNHEVAL — acceso de Administradora y Docentes

Esta versión conecta los formularios de acceso al backend PHP/MySQL. El inicio de sesión valida el rol en el servidor; no confía únicamente en el correo ni en `sessionStorage`.

## Docentes autorizados

La lista de 32 docentes del archivo entregado fue incorporada en `database/docentes_autorizados.csv`. Se conserva el dominio exacto de los correos (`@epgunheval.edu.pe`). El CSV contiene nombres y correos, nunca códigos.

## Código permanente por docente

Cada docente recibe un código aleatorio individual de 20 caracteres alfanuméricos (alfabeto sin caracteres ambiguos). El script lo envía al correo registrado y guarda únicamente `password_hash()` en MySQL. El código permanece como credencial hasta que soporte lo renueve. No se guarda ni se imprime en el servidor.

**Importante:** el envío real depende de que el servidor tenga correo saliente configurado. En `config/config.example.php` se deja el remitente; TI debe configurar `mail()`/relay SMTP institucional y verificar la entrega antes de usarlo con docentes reales. El paquete no puede enviar correos desde el equipo local por sí solo.

## Instalación

1. Requiere PHP 8.1+, MySQL/MariaDB y extensiones `pdo_mysql`.
2. Importa `database/schema.mysql.sql` en MySQL.
3. Copia `config/config.example.php` como `config/config.php` y configura base de datos y correo. No subas `config.php` a GitHub.
4. Sirve el proyecto desde Apache/PHP (por ejemplo XAMPP). Las páginas HTML llaman a `backend-php/public/api/` en el mismo dominio; no funciona abriendo los HTML con doble clic ni en GitHub Pages.
5. Configura el correo saliente institucional y prueba primero con una cuenta de prueba.
6. Desde la carpeta `backend-php`, ejecuta: `php scripts/enviar_codigos_docentes.php`. El script genera y envía códigos a las cuentas autorizadas. Las cuentas ya activas se omiten para no cambiar sus códigos. Si el envío falla, quedan inactivas y se puede volver a ejecutar tras corregir el correo saliente.
7. Crea la cuenta administradora por consola: `php scripts/create_user.php "Administradora" correo-autorizado@dominio-institucional.pe administradora`. La contraseña se ingresa de forma interactiva.

## Seguridad incluida

- Validación del rol esperado (`docente` o `administradora`) en el backend.
- Los docentes solo pueden autenticarse si su correo está en la lista importada y su cuenta fue provisionada.
- Hash de contraseñas/códigos con `password_hash()` y verificación con `password_verify()`.
- Sesión regenerada al iniciar sesión y cookie HttpOnly/SameSite.
- CSRF para el login y bloqueo básico después de 8 intentos fallidos en 15 minutos por correo/IP.
- Los dashboards consultan `/api/me.php` y verifican rol antes de mostrar su contenido.

## Límites antes de producción

- La cuenta administradora se crea por separado; no se inventa ni se obtiene de la lista docente.
- La autenticación de las APIs queda protegida por sesión/rol, pero TI debe revisar todos los endpoints y permisos de datos antes de producción.
- Configurar HTTPS, relay SMTP autenticado, políticas de rotación/revocación, copias de seguridad y auditoría.
- Un código permanente funciona como contraseña: si alguien lo reenvía o lo pierde, debe revocarse y generar otro. MFA/SSO institucional sería preferible cuando TI lo habilite.
