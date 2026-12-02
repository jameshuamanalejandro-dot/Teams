# Integración con el portal visual existente

El directorio raíz del ZIP conserva el prototipo HTML original. La carpeta `backend-php` agrega un backend PHP independiente para preparar la integración sin alterar el diseño original.

## Endpoints preparados

- `GET /api/health.php`: comprueba conexión a la base de datos.
- `GET /api/csrf.php`: obtiene token CSRF para peticiones que cambian datos.
- `POST /api/login.php`: autentica contra `users` y crea sesión segura.
- `GET /api/me.php`: consulta la sesión actual.
- `POST /api/logout.php`: cierra sesión.
- `GET /api/announcements.php`: lista anuncios publicados para el rol autenticado.
- `POST /api/announcements.php`: crea anuncio; solo administradora.
- `DELETE /api/announcements.php?id=ID`: oculta anuncio; solo administradora.

Las rutas requieren que el servidor web apunte a `backend-php/public` como raíz pública, o que se configuren rutas equivalentes. No expongas `config/`, `src/`, `scripts/` ni `database/` desde la raíz pública en producción.

## Integración del frontend

Las páginas actuales siguen usando autenticación de demostración en JavaScript. No consideres que el portal está protegido hasta reemplazar esa validación y conectar los formularios y módulos a estos endpoints. El backend no altera el frontend de forma automática para evitar romper los flujos y animaciones existentes.
