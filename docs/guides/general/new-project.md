# Iniciar un proyecto desde la plantilla

Pasos para convertir una copia de la plantilla en un proyecto propio. El propósito de la plantilla y lo que queda fuera
de ella están en [Introducción y objetivos](../../architecture/01-introduction-and-goals.md).

## Adoptar las reglas de trabajo

`AGENTS.md` limita el trabajo a la base de la plantilla, sin decisiones de negocio. Adáptalo al proyecto:

1. Elimina las secciones «Propósito del repositorio» y «Alcance».
2. En «Documentación de arquitectura (arc42)», sustituye la regla que excluye las funcionalidades de negocio por el
   alcance de la documentación del proyecto.
3. Conserva las reglas de idioma, código, commits, documentación y verificación.

## Cambiar la identidad del proyecto

- `README.md`, el logo de `docs/assets/` y el titular de `LICENSE`.
- `name` en el `package.json` de la raíz.
- El título y la versión del documento OpenAPI, en `apps/api/src/config/openapi.config.ts`
  ([documentación de la API](../../architecture/08-crosscutting-concepts/04-api-documentation.md)).
- El nombre de la base de datos de desarrollo, en `compose.yaml` y en `DATABASE_URL` de `apps/api/.env.example`.
- Opcional: el ámbito `@autana` de los paquetes compartidos. Cambia el `name` de `packages/ui/package.json` y
  `packages/schemas/package.json`, las dependencias que los declaran y todas las importaciones.

## Revisar los valores de partida

La plantilla incluye estas funcionalidades para funcionar. Consérvalas, ajústalas o sustitúyelas según el proyecto:

| Valor de partida                                                 | Ubicación                                                       | Referencia                                                                               |
| ---------------------------------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Página de inicio y página 404 del sitio público                  | `apps/web/src/pages/` y `apps/web/src/features/landing/`        | [`apps/web`](../../architecture/05-building-block-view/04-apps-web.md)                   |
| Página de inicio del panel                                       | `apps/app/src/features/home/`                                   | [`apps/app`](../../architecture/05-building-block-view/05-apps-app.md)                   |
| Métodos de inicio de sesión, plugins `username` y `admin`, roles | `createAuth()` en `apps/api/src/modules/auth/auth.ts`           | [Autenticación](../../architecture/08-crosscutting-concepts/06-authentication.md)        |
| Campos y reglas del registro y de la cuenta                      | `packages/schemas/src/auth/`                                    | [Autenticación](../../architecture/08-crosscutting-concepts/06-authentication.md)        |
| Códigos de error comunes                                         | `errorCodes` en `packages/schemas/src/common/error-response.ts` | [Respuestas de error](../../architecture/08-crosscutting-concepts/10-error-responses.md) |
| Límite de peticiones (`THROTTLE_TTL`, `THROTTLE_LIMIT`)          | `apps/api/.env.example`                                         | [Seguridad HTTP](../../architecture/08-crosscutting-concepts/03-http-security.md)        |

Para activar una función de Better Auth desactivada, sigue la
[guía de autenticación](../api/authentication.md#activar-una-función-desactivada).

## Adaptar la documentación de arquitectura

La documentación describe la plantilla. Al adoptarla:

- Sustituye el propósito y los objetivos de calidad por los del proyecto
  ([sección 1](../../architecture/01-introduction-and-goals.md)).
- Elimina la restricción organizativa de la plantilla y añade las del proyecto
  ([sección 2](../../architecture/02-architecture-constraints.md)).
- Añade el contexto de negocio ([sección 3](../../architecture/03-context-and-scope.md)).
- Decide qué riesgos asume el proyecto ([sección 11](../../architecture/11-risks-and-technical-debt.md)).

## Antes del primer despliegue

- Ejecuta la API con `NODE_ENV=production`: sin ella, `NODE_ENV` vale `development` y el limitador de peticiones de
  Better Auth, que solo actúa en producción, queda desactivado
  ([autenticación](../../architecture/08-crosscutting-concepts/06-authentication.md)).
- Genera un `BETTER_AUTH_SECRET` distinto en cada entorno y ajusta `BETTER_AUTH_URL` y `CORS_ORIGINS` a las direcciones
  públicas.
- Compila `apps/app` con `VITE_API_URL` y, si alguna página consume la API, `apps/web` con `PUBLIC_API_URL`.
- Desactiva la documentación de la API (`OPENAPI_ENABLED=false`) salvo que deba ser pública
  ([documentación de la API](../../architecture/08-crosscutting-concepts/04-api-documentation.md)).
- Detrás de un proxy inverso, configura `trust proxy` y revisa `advanced.ipAddress`
  ([detrás de un proxy inverso](../../architecture/08-crosscutting-concepts/03-http-security.md#831-detrás-de-un-proxy-inverso)).
- Si el panel y la API se sirven desde dominios distintos, configura las cookies
  ([autenticación](../../architecture/08-crosscutting-concepts/06-authentication.md)).
- Ajusta el retardo de apagado a tu balanceador
  ([salud y apagado](../../architecture/08-crosscutting-concepts/09-health-and-shutdown.md)).
- Aplica las migraciones con `pnpm db:migrate` y asigna el primer administrador
  ([guía de autenticación](../api/authentication.md#asignar-el-primer-administrador)).
