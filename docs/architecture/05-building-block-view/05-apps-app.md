# 5.2.5 `apps/app`

Además de las [convenciones comunes](03-frontend-conventions.md):

```text
apps/app/
├── .env.example                     # VITE_API_URL: dirección de apps/api, incluida su ruta base
├── index.html                       # Documento HTML único y script de tema previo al primer render
├── vite.config.ts                   # Plugins de React, React Compiler y Tailwind CSS
└── src/
    ├── main.tsx                     # Punto de arranque: proveedores globales y router
    ├── app/                         # Raíz de composición: conoce todas las funcionalidades
    │   ├── router.tsx               # Monta las rutas de cada funcionalidad en el área pública o en el dashboard
    │   ├── navigation.tsx           # Menús de la barra lateral: el principal y el del usuario, una entrada por funcionalidad
    │   ├── dashboard-layout.tsx     # Área privada: exige sesión y monta la plantilla del dashboard
    │   ├── not-found-page.tsx       # Ruta comodín (*): página 404 dentro del dashboard
    │   ├── error-boundary.tsx       # Pantalla de error de la ruta raíz
    │   └── hydrate-fallback.tsx     # Pantalla de carga mientras se descarga la primera ruta
    ├── components/                  # Organismos compartidos: app-sidebar, nav-main, nav-user y site-header (dashboard-01), y user-avatar
    ├── templates/
    │   └── dashboard-template.tsx   # Barra lateral, cabecera y contenido del dashboard
    ├── lib/                         # Clientes de la API, de Better Auth y de consultas
    └── features/
        ├── auth/                    # Inicio de sesión, registro, sesión y actualización de la cuenta, fuera del dashboard
        ├── account/                 # Datos de la cuenta y cambio de username y nombre (/account)
        ├── health/                  # Estado de la API (GET health y GET ready) y página System Status (/system-status)
        ├── home/                    # Página de inicio (/): bienvenida, accesos rápidos, tecnologías y ayuda
        └── <feature>/
            ├── paths.ts             # URL absolutas de la funcionalidad
            ├── routes.tsx           # Sus rutas, con cada página cargada con lazy
            ├── pages/               # Páginas y layouts de ruta
            └── templates/           # Plantillas propias
```

La interfaz sigue Atomic Design. Los niveles se reparten así:

| Nivel              | Ubicación                                                            | Responsabilidad                                                                                                                                                                                |
| ------------------ | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Átomos y moléculas | `packages/ui`                                                        | Componentes de shadcn/ui, que las aplicaciones usan sin reescribirlos.                                                                                                                         |
| Organismos         | `features/<feature>/components/`, o `components/` si los usan varias | Reciben los datos por props y comunican las acciones con callbacks. Pueden tener estado de interfaz, como un formulario de React Hook Form, pero no consultan la API ni deciden la navegación. |
| Plantillas         | `features/<feature>/templates/`, o `templates/` si las usan varias   | Estructura de una página con huecos (`children` o props de tipo `ReactNode`), sin datos.                                                                                                       |
| Páginas            | `features/<feature>/pages/` y `app/`                                 | Obtienen y transforman los datos con `features/<feature>/api/`, crean los handlers que reciben los organismos, deciden las redirecciones y componen plantillas y organismos.                   |

- **Dependencias.** `app/` es la raíz de composición: importa de cualquier funcionalidad y ningún módulo importa de
  ella. Dentro de `features/`, solo `pages/` importa de otras funcionalidades; como las páginas solo las importa el
  router, esas dependencias no forman ciclos. `components/`, `templates/`, `hooks/` y `lib/` no importan de `features/`
  ni de `app/`.
- **Rutas.** Cada funcionalidad declara sus URL en `paths.ts`, que también usan sus enlaces y redirecciones, y sus rutas
  en `routes.tsx`, con rutas absolutas y cada página cargada con `lazy` en un archivo propio. `router.tsx` decide dónde
  se montan: `auth`, en el área pública con su propio layout; las demás funcionalidades, en el dashboard. Los pasos para
  añadir una están en la [guía de funcionalidades](../../guides/frontend/app-features.md).
- **Páginas y layouts.** Una página declara su título con el elemento `<title>` de React 19. Un layout de ruta
  (`pages/layout.tsx` o `app/dashboard-layout.tsx`) agrupa páginas sin añadir un segmento a la URL y las renderiza con
  `<Outlet />`.
- **Ruta raíz.** Una ruta sin URL ni componente agrupa las dos áreas y declara `ErrorBoundary` y `HydrateFallback`.
  - `HydrateFallback` se muestra mientras se descarga el código de la primera ruta. Sin él, React Router no muestra nada
    durante esa descarga.
  - `ErrorBoundary` sustituye a la pantalla de depuración de React Router ante cualquier error de una ruta, incluido un
    fallo al descargar su código. Registra el error en consola en lugar de mostrarlo.
  - Ambos se importan sin `lazy`: deben estar disponibles antes de que se descargue cualquier ruta y cuando esa descarga
    falla.
- **Datos.** React Router solo resuelve las rutas: no se usan loaders ni actions. Las páginas obtienen los datos con
  TanStack Query, mediante las consultas y mutaciones de `features/<feature>/api/`.
- **Dashboard.** El bloque `dashboard-01`, sin su contenido de ejemplo, es el marco de todas las funcionalidades salvo
  `auth`. `dashboard-layout.tsx` monta `DashboardTemplate` con `AppSidebar`, que recibe los menús de `navigation.tsx` y
  el usuario de la sesión. Las URL sin ruta muestran `not-found-page.tsx` dentro del dashboard.
  - `navigation` es el menú principal. `userNavigation` es el menú desplegable del usuario, en el pie de la barra
    lateral, con las funcionalidades sobre el usuario (Account) y el cierre de sesión.
  - El contenido de las páginas ocupa un contenedor común de `DashboardTemplate`
    ([disposición](../08-crosscutting-concepts/12-interface-design.md#8124-disposición-y-superficies)).
  - La cabecera muestra el título de la ruta más profunda que lo declara en `handle: { title }`. Es independiente del
    `<title>` del documento, que declara cada página.
  - Del bloque original no se incluyen las acciones ni los grupos de ejemplo de la barra lateral ("Quick Create",
    "Inbox", "Documents", el menú secundario ni las entradas Billing y Notifications del menú del usuario), porque
    dependen de cada proyecto.
- **Sesión.** La sesión es la consulta `['auth', 'session']`. Sin sesión, el dashboard redirige a `/auth/sign-in` y
  guarda la URL pedida en el estado de la navegación; con sesión, el layout de `auth` redirige a esa URL o a `/`. Al
  iniciar sesión, registrarse o actualizar la cuenta, la consulta se recarga; al cerrar sesión, pasa a `null` y se
  eliminan las demás consultas, para que el siguiente usuario no vea datos del anterior.
- **Autenticación.** Inicio de sesión y registro con email y contraseña, sin proveedores externos ni recuperación de
  contraseña. Todas las llamadas al cliente de Better Auth, incluida la actualización de la cuenta que usa `account`,
  están en `features/auth/api/`. Los formularios validan con los esquemas de `@autana/schemas/auth/*`
  ([autenticación](../08-crosscutting-concepts/06-authentication.md)) y muestran los errores de Better Auth según su
  `code`. `lib/auth-client.ts` construye la dirección de Better Auth a partir de `VITE_API_URL`
  ([ruta base](../08-crosscutting-concepts/07-api-base-path.md)).
- **Cuenta.** `/account` muestra los datos del usuario y el formulario para cambiar `username` y `name`. Los datos salen
  de la sesión, no de otra consulta.
- **Estado de la API.** System Status (`/system-status`) muestra el resultado de `GET health` y `GET ready`
  ([salud y apagado](../08-crosscutting-concepts/09-health-and-shutdown.md)), validado con los esquemas de
  `@autana/schemas/health/*`. Las consultas se repiten cada 30 s y no se reintentan, porque un fallo es un estado que se
  muestra. Las dependencias se listan a partir de `details`, de modo que una comprobación nueva de la API aparece sin
  cambiar el frontend.
- **Página de inicio.** Presenta el dashboard y enlaza a las demás funcionalidades. Es un
  [valor de partida](../12-glossary.md) que cada proyecto derivado sustituye.
- **Formularios.** Siguen la integración de shadcn con React Hook Form: cada campo es un `Controller` que renderiza
  `Field`, `FieldLabel`, el control y `FieldError`, y el esquema se aplica con `zodResolver`. El organismo recibe
  `onSubmit` y la página lo crea. El error de un envío se muestra encima de los campos
  ([patrones](../08-crosscutting-concepts/12-interface-design.md#8125-patrones)).
- **Entorno.** `VITE_API_URL` incluye la ruta base de la API (`http://localhost:3000/v1` en desarrollo). Vite la
  incorpora al compilar, así que cambiarla exige un nuevo build.
