# 8.6 Autenticación

Se aplica a `apps/api`. La instancia de Better Auth está en `src/modules/auth/auth.ts` y su montaje en
`src/modules/auth/auth.module.ts`, con `@thallesp/nestjs-better-auth`. La configuración está en el namespace `auth`
(`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`).

| Aspecto               | Decisión                                                                                        |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| Métodos               | Email y contraseña, con verificación y recuperación por correo                                  |
| Plugins               | `username` (inicio de sesión con nombre de usuario) y `admin` (roles `user` y `admin`, bloqueo) |
| Rutas                 | `<API_BASE_PATH>/auth/*` (`/v1/auth/*`), declarado como `basePath` en `createAuth()`            |
| Sesión                | Cookie `better-auth.session_token`, gestionada por Better Auth                                  |
| Orígenes de confianza | `trustedOrigins` = `CORS_ORIGINS`                                                               |

- **Correo de autenticación.** Better Auth genera y valida los enlaces de verificación y recuperación. El registro envía
  la verificación y el usuario puede solicitar un reenvío. El inicio de sesión admite cuentas sin verificar. La
  recuperación envía un enlace y, tras guardar la contraseña nueva, se envía un aviso. El cliente que inicia la
  recuperación proporciona el destino permitido al que volverá el usuario mediante `redirectTo`.
- **Eventos de usuario.** `AuthModule` publica `userRegistered` tras confirmar el alta en PostgreSQL. Los callbacks de
  Better Auth publican `userEmailVerificationRequested`, `userPasswordResetRequested` y `userPasswordReset`.
  `EmailModule` atiende los tres eventos de correo. Los contratos viven en `src/common/events/user.events.ts`.
- **Rutas desactivadas.** `disabledPaths`, en `createAuth()`, lista las rutas de Better Auth que no funcionan con esta
  configuración: inicio de sesión social y cuentas vinculadas, además de `change-email` y `delete-user`, desactivadas
  por defecto. Con `OPENAPI_ENABLED` en `false` incluye también las dos rutas del plugin `openAPI()`
  ([documentación de la API](04-api-documentation.md)).
  - Responden 404 y no aparecen en la referencia de Better Auth. Las rutas de una función configurada no se incluyen en
    `disabledPaths`.
  - Las rutas desactivadas con parámetros, como `/callback/:id`, solo desaparecen de la referencia: por HTTP responden
    con un error, no con 404.
- **Reglas del registro y de la cuenta.** El registro pide `username`, `name`, `email` y `password`; la actualización de
  la cuenta (`/update-user`), `username` y `name`. Cada campo tiene su esquema en `packages/schemas/src/auth/`, que
  también usan los formularios de [`apps/app`](../05-building-block-view/05-apps-app.md). La API aplica las mismas
  reglas:
  - Los límites de longitud de `username` y `password` y el formato de `username` se pasan a los plugins de Better Auth,
    que los comprueban en todas las rutas que reciben esos campos.
  - Better Auth no comprueba el formato de `name` ni la longitud de `email`, y el plugin `username` no exige el campo.
    Por eso un hook `before` valida el cuerpo de `/sign-up/email` y de `/update-user` con el esquema de cada petición y
    responde 400 con el código `VALIDATION_FAILED`. Se ejecuta antes que los hooks de los plugins y que la comprobación
    de la sesión, sin consultar la base de datos.
  - `/update-user` no admite cambios parciales: exige `username` y `name`. Tampoco cambia el email, porque
    `change-email` está desactivada.
  - El plugin `username` solo copia `username` en `displayUsername` al registrarse. Al actualizar la cuenta, el mismo
    hook lo copia, para que `displayUsername` no conserve el valor anterior.
  - El plugin `username` guarda el nombre de usuario en minúsculas: `Juan.P` y `juan.p` son el mismo usuario.
- **Protección por defecto.** `AuthModule` registra un guard global: toda ruta exige sesión salvo que se marque con
  `@AllowAnonymous()` o `@OptionalAuth()`. `@Session()` inyecta la sesión, tipada con `UserSession<Auth>`, y
  `@Roles(['admin'])` restringe una ruta por rol.
- **Montaje.** El handler de Better Auth es un middleware que atiende `/v1/auth/*` antes del router de NestJS, no un
  controlador ([9.3](../09-architecture-decisions.md#93-better-auth-integrado-en-la-api)). Esas rutas reciben las
  cabeceras de seguridad, CORS, CSRF y compresión ([seguridad HTTP](03-http-security.md)), pero no pasan por guards,
  pipes ni filtros: el límite de peticiones de `ThrottlerGuard` y el guard de autenticación no se les aplican, y no
  aparecen en el documento OpenAPI de los controladores. Usan el limitador de Better Auth con sus valores por defecto:
  solo está activo en producción y guarda los contadores en memoria
  ([Better Auth: rate limit](https://www.better-auth.com/docs/concepts/rate-limit)).
- **Cuerpo de las peticiones.** Better Auth lee el cuerpo sin procesar de sus rutas, así que `main.ts` y
  `createTestApp()` crean la aplicación con `bodyParser: false`. La librería vuelve a añadir los parsers de JSON y
  URL-encoded para el resto de rutas. Por la misma razón, la opción `rawBody` de `NestFactory.create()` no tiene efecto:
  se usa `bodyParser.rawBody` de la librería.
- **CORS.** Se configura solo en `app.setup.ts`. `disableTrustedOriginsCors: true` evita que la librería lo habilite por
  segunda vez con `trustedOrigins`.
- **Persistencia.** Las tablas están en `src/database/schema/auth.ts`, en plural (`usePlural: true`), porque `user` es
  una palabra reservada de PostgreSQL. Siguen las convenciones de [persistencia](05-persistence.md): clave primaria
  `id()`, `uuid` en las claves foráneas, fechas con zona horaria y nombres en snake_case. Con
  `advanced.database.generateId: false`, Better Auth deja que la base de datos genere los UUIDv7. El adaptador se
  importa de `@better-auth/drizzle-adapter/relations-v2`, la entrada que corresponde a las relaciones de Drizzle 1.0.
- **Cambios de esquema.** `schema/auth.ts` no se genera al compilar: parte del esquema que produce el CLI de Better
  Auth, que no puede cargar `createAuth()` porque depende de la inyección de dependencias. Los cambios de esquema de una
  nueva versión o de un plugin se trasladan a mano ([riesgos](../11-risks-and-technical-debt.md),
  [guía de autenticación](../../guides/api/authentication.md#trasladar-cambios-de-esquema)).
- **Primer administrador.** El plugin `admin` solo permite gestionar usuarios a quien ya tiene el rol `admin`, así que
  el primero recibe el rol directamente en la base de datos
  ([guía de autenticación](../../guides/api/authentication.md#asignar-el-primer-administrador)).
- **Cookies entre dominios.** En desarrollo, `apps/app` y `apps/api` comparten el sitio `localhost` y la cookie
  `SameSite=Lax` funciona. Si en producción se sirven desde dominios distintos, hace falta configurar
  `advanced.crossSubDomainCookies` o las opciones de la cookie, según la topología de cada despliegue.
- **Pruebas.** Las pruebas e2e de `test/modules/auth/` comprueban, sin consultar la base de datos, el guard global, los
  parsers de las demás rutas, que Better Auth responde en `/v1/auth`, las rutas desactivadas, la referencia de Better
  Auth con su CSP y el rechazo de los registros y las actualizaciones de la cuenta inválidos. Los registros, inicios de
  sesión y restablecimientos válidos se prueban con PostgreSQL y un transporte de correo en memoria
  ([pruebas](02-testing.md)).
