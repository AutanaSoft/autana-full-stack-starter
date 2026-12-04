# 4. Estrategia de solución

Esta sección resume las elecciones tecnológicas y su motivo. Las restricciones que las condicionan están en la
[sección 2](02-architecture-constraints.md), y las decisiones con más consecuencias, con sus alternativas, en la
[sección 9](09-architecture-decisions.md).

## 4.1 Descomposición del sistema

El sistema se divide en una API REST, una aplicación de consola, dos aplicaciones frontend (páginas públicas y panel de
control) y dos paquetes compartidos (componentes de interfaz y esquemas). Los bloques y sus responsabilidades se
detallan en la [vista de bloques de construcción](05-building-block-view/README.md#51-nivel-1-sistema-completo).

La aplicación de consola `apps/desk` utiliza un contexto standalone de NestJS y se distribuye en Windows con Node SEA.

## 4.2 Decisiones tecnológicas

### 4.2.1 Monorepo y herramientas

| Aspecto              | Tecnología                         | Motivo                                                                                                                  |
| -------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Monorepo             | pnpm 11 y Turborepo                | Workspaces enlazados y caché de tareas en todo el monorrepo.                                                            |
| Lenguaje             | TypeScript 6 (ESM)                 | Un solo lenguaje y sistema de módulos en todo el repositorio.                                                           |
| Entorno de ejecución | Node.js                            | Versión mínima en las [restricciones técnicas](02-architecture-constraints.md#21-restricciones-técnicas).               |
| Linting              | oxlint                             | Linting rápido, con reglas que usan información de tipos.                                                               |
| Formato              | Prettier y `prettier-plugin-astro` | Formato único para código, Markdown y componentes `.astro`.                                                             |
| Pruebas              | Vitest 4 y Supertest               | Mismo motor que Vite; Supertest para pruebas HTTP end-to-end.                                                           |
| Git hooks y commits  | Husky, lint-staged y commitlint    | Comprobaciones automáticas antes de commit y push.                                                                      |
| Integración continua | GitHub Actions                     | Repite en cada push a `main` y en cada pull request las comprobaciones de `pre-push`, la compilación y las pruebas e2e. |
| Servicios locales    | Docker Compose                     | Base de datos de desarrollo opcional ([entorno de desarrollo](07-deployment-view.md#71-entorno-de-desarrollo)).         |

### 4.2.2 Backend (`apps/api`)

| Aspecto                    | Tecnología                                                         | Motivo                                                                                                                                               |
| -------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework                  | NestJS 12 sobre Express, compilado con SWC                         | Estructura modular e inyección de dependencias.                                                                                                      |
| Base de datos              | PostgreSQL (driver `pg`)                                           | Base de datos relacional que genera las claves primarias ([9.5](09-architecture-decisions.md#95-uuidv7-generados-por-la-base-de-datos)).             |
| ORM y migraciones          | Drizzle ORM y drizzle-kit 1.0.0-rc.6, `@nestjs/drizzle`            | Esquema y consultas tipados; migraciones desde el esquema.                                                                                           |
| Autenticación              | Better Auth, `@thallesp/nestjs-better-auth` y adaptador de Drizzle | Autenticación propia, sin proveedor externo ([9.3](09-architecture-decisions.md#93-better-auth-integrado-en-la-api)).                                |
| Validación y serialización | Zod 4 con Standard Schema de NestJS                                | Los mismos esquemas en el servidor y en los clientes ([9.1](09-architecture-decisions.md#91-esquemas-zod-compartidos-para-validar-y-serializar)).    |
| Configuración              | `@nestjs/config` y Zod 4                                           | Configuración por namespaces, validada al arrancar ([configuración](08-crosscutting-concepts/01-configuration.md)).                                  |
| Salud del servicio         | `@nestjs/terminus`                                                 | Endpoints de salud del servicio y sus dependencias.                                                                                                  |
| Cabeceras y CSRF           | `useSecurityHeaders()` y `enableCsrfProtection()` de NestJS        | Integrados en NestJS, sin dependencias adicionales ni tokens ([9.4](09-architecture-decisions.md#94-protección-csrf-con-fetch-metadata-sin-tokens)). |
| Límite de peticiones       | `@nestjs/throttler`                                                | Protección básica frente al abuso de la API.                                                                                                         |
| Compresión                 | `compression`                                                      | Menor tamaño de las respuestas HTTP.                                                                                                                 |
| Documentación de API       | `@nestjs/swagger` y Scalar                                         | OpenAPI generado desde el código ([documentación de la API](08-crosscutting-concepts/04-api-documentation.md)).                                      |

### 4.2.3 Frontend

#### 4.2.3.1 Común (`apps/web`, `apps/app` y `packages/ui`)

| Aspecto                  | Tecnología                                       | Motivo                                                                                                      |
| ------------------------ | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Configuración de partida | Plantillas de monorrepo de shadcn (Vite y Astro) | Se conserva su configuración por defecto, salvo lo que exigen las convenciones del repositorio.             |
| Interfaz                 | React 19                                         | Base de los componentes de shadcn/ui.                                                                       |
| Componentes              | shadcn/ui sobre Base UI                          | Componentes versionados en el repositorio y compartidos.                                                    |
| Estilos                  | Tailwind CSS 4                                   | Sistema de estilos de shadcn/ui ([diseño de la interfaz](08-crosscutting-concepts/12-interface-design.md)). |
| Iconos                   | lucide-react                                     | Librería de iconos configurada en shadcn/ui.                                                                |

#### 4.2.3.2 `apps/web`

| Aspecto               | Tecnología                                        | Motivo                                                                               |
| --------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Framework             | Astro 7 e integración `@astrojs/react`            | HTML por página para buscadores; React solo en los componentes interactivos (islas). |
| Renderizado           | Generación estática (salida por defecto de Astro) | Sin servidor en ejecución.                                                           |
| Acceso a la API       | Axios                                             | Permite consumir la API al compilar o desde islas cuando una página lo necesite.     |
| Comprobación de tipos | `astro check` (`@astrojs/check`)                  | `tsc` no analiza los componentes `.astro`.                                           |

#### 4.2.3.3 `apps/app`

| Aspecto                     | Tecnología                                                                       | Motivo                                                                                                                                                                    |
| --------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bundler                     | Vite 8 y `@vitejs/plugin-react`                                                  | Configuración por defecto de la plantilla Vite de shadcn.                                                                                                                 |
| Compilación                 | React Compiler (`babel-plugin-react-compiler` mediante `@rolldown/plugin-babel`) | Memoización automática, sin `useMemo` ni `useCallback` manuales.                                                                                                          |
| Enrutado                    | React Router 8 en modo data (`createBrowserRouter`)                              | Divide el código por ruta; los datos los gestiona TanStack Query ([9.6](09-architecture-decisions.md#96-datos-del-panel-con-tanstack-query-sin-loaders-de-react-router)). |
| Renderizado                 | SPA (un único `index.html`)                                                      | Panel privado: no necesita HTML por página.                                                                                                                               |
| Datos del servidor          | TanStack Query 5 y Axios                                                         | Consultas a la API con caché.                                                                                                                                             |
| Panel                       | Bloque `dashboard-01` de shadcn                                                  | Marco común a todas las funcionalidades, salvo la autenticación.                                                                                                          |
| Organización de la interfaz | Atomic Design por funcionalidades                                                | Cada funcionalidad agrupa sus organismos, plantillas, páginas y rutas ([5.2.5](05-building-block-view/05-apps-app.md)).                                                   |
| Autenticación               | Cliente de Better Auth (`better-auth/client`) con TanStack Query                 | La sesión comparte la caché del resto de datos del servidor.                                                                                                              |
| Formularios                 | React Hook Form y `@hookform/resolvers`                                          | Integración que documenta shadcn para `Field`; valida con los esquemas compartidos.                                                                                       |

### 4.2.4 Esquemas compartidos (`packages/schemas`)

| Aspecto                      | Tecnología                      | Motivo                                                                                                                                     |
| ---------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Esquemas de request/response | Zod 4                           | Un único contrato; los cambios se detectan al compilar.                                                                                    |
| Gestión de dependencias      | Protocolo `workspace:*` de pnpm | Los consumidores usan siempre la versión local del paquete.                                                                                |
| Compilación                  | `tsc`, salida ESM en `dist/`    | Node.js ejecuta el paquete en `apps/api` sin transpilarlo ([9.2](09-architecture-decisions.md#92-packagesschemas-como-paquete-compilado)). |

## 4.3 Enfoque por objetivo de calidad

| Objetivo de calidad ([1.2](01-introduction-and-goals.md#12-objetivos-de-calidad)) | Enfoque                                                                                                                                                                             |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Contratos tipados                                                                 | Esquemas Zod compartidos en `packages/schemas`, aplicados en la API y en los frontends ([9.1](09-architecture-decisions.md#91-esquemas-zod-compartidos-para-validar-y-serializar)). |
| Seguridad por defecto                                                             | Guard de autenticación, cabeceras, CSRF y límite de peticiones globales ([seguridad HTTP](08-crosscutting-concepts/03-http-security.md)).                                           |
| Convenciones comprobables                                                         | oxlint, Prettier, commitlint y pruebas en los hooks de Git ([convenciones](02-architecture-constraints.md#23-convenciones)).                                                        |
| Base mínima y sustituible                                                         | Funcionalidades de partida aisladas en módulos y `features/` propios ([vista de bloques](05-building-block-view/README.md#52-nivel-2)).                                             |
