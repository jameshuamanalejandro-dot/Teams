# UNHEVAL · Portal Académico HTML

Versión estática del portal universitario UNHEVAL, preparada para abrirse directamente como HTML
y para publicarse en GitHub Pages.

## Incluye
- Acceso de administradora
- Acceso restringido a administradora y docentes
- Acceso y portal docente
- Asistencia y seguimiento académico
- Cursos, notas y datos del estudiante
- Anuncios y notificaciones
- Integración de enlaces a Microsoft Teams
- Libros virtuales
- Exportación PDF del módulo administrativo
- Diseño responsive
- Animaciones y transiciones originales conservadas en `assets/css/style.css`

## Estructura

```text
/
├── index.html
├── estudiante.html
├── dashboard-estudiante.html
├── docente-login.html
├── docente.html
├── administrador.html
├── assets/
│   ├── css/style.css
│   ├── js/
│   └── img/
└── .nojekyll
```

## Importante sobre autenticación

Esta versión es un prototipo estático HTML/JavaScript. `sessionStorage` y las validaciones
del navegador NO constituyen autenticación segura. Para producción universitaria se debe conectar
a un backend o proveedor de identidad institucional y validar permisos en servidor.

## Nota de seguridad

Este sitio sigue siendo un prototipo estático. Los accesos de demostración se validan en el navegador
y los datos de anuncios/asistencia se guardan localmente; no debe utilizarse como autenticación ni
almacenamiento seguro en producción. La autenticación real y la autorización deben realizarse en servidor.

## GitHub Pages

Sube el contenido de esta carpeta como raíz del repositorio. `index.html` será la entrada del sitio.


## Nueva carpeta: backend PHP

Se añadió `backend-php/` con una plantilla de backend, API inicial, esquema SQL y guía de instalación. El portal HTML original se conserva sin cambios para proteger el diseño y las animaciones. Consulta `backend-php/README.md`. La interfaz aún debe integrarse con la API y no debe usarse con datos reales hasta completar las pruebas y la revisión de TI.

## Accesos habilitados en esta versión

- Administrador/a: `index.html`.
- Docentes: `docente-login.html`.
- El acceso de estudiantes está deshabilitado y sus rutas de inicio redirigen al acceso principal. Se conservan las funciones académicas que permiten al personal gestionar información de alumnos.

**Seguridad:** esta modificación retira el acceso visual de estudiantes, pero la autenticación estática del navegador sigue siendo demostrativa. Para impedir accesos no autorizados de forma real, se debe integrar y configurar el backend PHP/SQL, registrar las cuentas permitidas y validar el rol en el servidor.
