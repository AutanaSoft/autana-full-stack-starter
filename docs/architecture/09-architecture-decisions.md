# 9. Decisiones de arquitectura

Esta sección recoge las decisiones con más consecuencias para quien amplía la plantilla, con sus alternativas. La
[estrategia de solución](04-solution-strategy.md) resume el resto de elecciones tecnológicas, y los
[conceptos transversales](08-crosscutting-concepts/README.md) describen cómo se aplican.

## 9.1 Esquemas Zod compartidos para validar y serializar

- **Contexto.** La API y los frontends validan los mismos datos: el cuerpo de las peticiones, los formularios que lo
  producen y las respuestas que los frontends leen.
- **Decisión.** Cada petición y cada respuesta de la API se define con un esquema Zod 4 de `packages/schemas`. La API
  los aplica con las piezas de Standard Schema de NestJS, y los frontends con `zodResolver` y al leer las respuestas.
- **Alternativa descartada.** Los DTO con `class-validator`, la opción clásica de NestJS: solo sirven en la API y no se
  pueden reutilizar en los formularios.
- **Consecuencias.**
  - Un cambio en un contrato hace fallar la compilación de cada aplicación que lo usa.
  - `@nestjs/swagger` no lee `@SerializeOptions`, así que cada ruta declara su esquema de respuesta dos veces.
  - Cada respuesta con esquema se valida en cada petición.
- **Detalle.** [Validación y serialización](08-crosscutting-concepts/11-validation-and-serialization.md).

## 9.2 `packages/schemas` como paquete compilado

- **Contexto.** `apps/api` se compila con el CLI de Nest, que no transpila las dependencias del workspace, y Node.js
  ejecuta su salida directamente.
- **Decisión.** El paquete genera su propia salida ESM en `dist/` con `tsc` y la expone por subrutas en `exports`.
- **Alternativa descartada.** Exponer el código fuente, como `packages/ui`: solo funciona con consumidores que lo
  transpilan, como Vite.
- **Consecuencias.**
  - Turborepo compila el paquete antes de las tareas de sus consumidores (`^build`).
  - En desarrollo, `apps/api` debe reiniciarse para recoger los cambios del paquete.
  - Cada dominio nuevo necesita su entrada en `exports`.
- **Detalle.** [`packages/schemas`](05-building-block-view/01-packages-schemas.md).

## 9.3 Better Auth integrado en la API

- **Contexto.** La plantilla necesita autenticación propia, sin depender de un servicio externo que cada proyecto
  tendría que contratar.
- **Decisión.** Better Auth, montado con `@thallesp/nestjs-better-auth` y persistido con el adaptador de Drizzle. Su
  handler es un middleware que atiende `<API_BASE_PATH>/auth/*` antes del router de NestJS.
- **Alternativa descartada.** Un proveedor de identidad externo.
- **Consecuencias.**
  - Las rutas de Better Auth no pasan por los guards, pipes ni filtros de NestJS: usan su propio limitador de
    peticiones, su propio cuerpo de error y su propio documento OpenAPI.
  - La aplicación se crea con `bodyParser: false`, porque Better Auth lee el cuerpo sin procesar.
  - Su esquema de base de datos se mantiene a mano ([riesgos](11-risks-and-technical-debt.md)).
- **Detalle.** [Autenticación](08-crosscutting-concepts/06-authentication.md).

## 9.4 Protección CSRF con Fetch Metadata, sin tokens

- **Contexto.** La sesión viaja en una cookie, y `apps/web` y `apps/app` llaman a la API desde otros orígenes.
- **Decisión.** `app.enableCsrfProtection()` de NestJS, que rechaza las peticiones que cambian estado según
  `Sec-Fetch-Site` y `Origin`, con `trustedOrigins` igual a `CORS_ORIGINS`.
- **Alternativa descartada.** Los tokens CSRF, que exigen una cookie o un campo adicional y cambios en cada cliente.
- **Consecuencias.**
  - Los clientes no cambian.
  - Las peticiones sin `Origin` ni `Sec-Fetch-Site`, de clientes que no son navegadores, se aceptan.
  - Los handlers de `GET`, `HEAD` y `OPTIONS` no deben modificar estado, y los WebSockets quedan fuera.
- **Detalle.** [Seguridad HTTP](08-crosscutting-concepts/03-http-security.md).

## 9.5 UUIDv7 generados por la base de datos

- **Contexto.** Todas las tablas necesitan una clave primaria, incluidas las de Better Auth.
- **Decisión.** La clave primaria es un `uuid` que genera PostgreSQL con `uuidv7()`. Better Auth no genera los
  identificadores (`generateId: false`).
- **Alternativa descartada.** UUIDv4 con `gen_random_uuid()`: su orden aleatorio fragmenta más el índice de la clave
  primaria.
- **Consecuencias.**
  - Exige PostgreSQL 18 o superior ([restricciones](02-architecture-constraints.md#21-restricciones-técnicas)).
  - El identificador revela el momento de creación de la fila.
- **Detalle.** [Persistencia](08-crosscutting-concepts/05-persistence.md).

## 9.6 Datos del panel con TanStack Query, sin loaders de React Router

- **Contexto.** `apps/app` necesita enrutado con división de código por ruta y una caché de los datos del servidor,
  incluida la sesión.
- **Decisión.** React Router en modo data solo resuelve las rutas y carga cada página con `lazy`. Las páginas obtienen
  los datos con TanStack Query; no se usan loaders ni actions.
- **Alternativa descartada.** Los loaders y actions de React Router, que separarían la sesión y los datos de la caché de
  TanStack Query.
- **Consecuencias.**
  - Todos los datos del servidor, incluida la sesión, comparten una caché.
  - La consulta de una página empieza cuando se ha descargado su código, no en paralelo.
- **Detalle.** [`apps/app`](05-building-block-view/05-apps-app.md).
