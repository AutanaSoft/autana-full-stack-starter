# 8.11 Validación y serialización

Se aplica a las rutas de los controladores de `apps/api`. Las peticiones y las respuestas se comprueban con esquemas Zod
4 a través de [Standard Schema](https://standardschema.dev), con las piezas que incluye NestJS, registradas en
`app.module.ts`:

| Dirección | Pieza de `@nestjs/common`                                 | Registro          | Esquema en la ruta                      |
| --------- | --------------------------------------------------------- | ----------------- | --------------------------------------- |
| Petición  | `StandardSchemaValidationPipe` (`src/common/pipes/`)      | `APP_PIPE`        | `@Body({ schema })`, `@Query`, `@Param` |
| Respuesta | `StandardSchemaSerializerInterceptor`, sin esquema propio | `APP_INTERCEPTOR` | `@SerializeOptions({ schema })`         |

Toda petición y toda respuesta de una ruta se definen mediante un esquema, incluso cuando su valor es escalar
([9.1](../09-architecture-decisions.md#91-esquemas-zod-compartidos-para-validar-y-serializar)). En la petición, cada
cuerpo, consulta y parámetro de ruta que use el handler declara el suyo; en la respuesta, todo cuerpo que se envíe. De
este modo, todas se validan con el mismo mecanismo y sus esquemas tienen una ubicación única
([esquemas compartidos](#8113-esquemas-compartidos-y-fechas)).

Las pruebas de `test/app/` (`error-response`, `serialization` y `openapi`) comprueban estas reglas. Cómo declarar los
esquemas de un endpoint: [guía de esquemas](../../guides/api/schemas.md).

## 8.11.1 Validación de las peticiones

- **Solo con esquema.** El pipe valida únicamente los parámetros que declaran `schema`. Un parámetro sin esquema llega
  al handler sin validar.
- **Valor transformado.** El handler recibe el valor que produce el esquema: sin las claves que `z.object()` no declara
  y con las conversiones aplicadas.
- **Texto de la URL.** Los parámetros de ruta y de consulta llegan como texto. Se convierten con el esquema:
  `z.coerce.number()` para números y `z.stringbool()` para booleanos, porque `z.coerce.boolean()` convierte `"false"` en
  `true`.
- **Decoradores propios.** Los parámetros de decoradores creados con `createParamDecorator`, como `@Session()`, no se
  validan (`validateCustomDecorators` es `false`).
- **Error.** Un valor inválido se responde con 400 `VALIDATION_FAILED` y un detalle por campo
  ([respuestas de error](10-error-responses.md)).

## 8.11.2 Serialización de las respuestas

- **Por ruta.** El interceptor no tiene un esquema por defecto: solo pasa por el esquema la respuesta de las rutas que
  lo declaran con `@SerializeOptions({ schema })`, en el método o en la clase del controlador. El del método prevalece.
  Una ruta sin esquema, como las de prueba, envía la respuesta sin cambios.
- **Campos no declarados.** `z.object()` elimina las claves que no declara, de modo que un dato interno que devuelva el
  servicio no llega al cliente. No se usa `z.strictObject()`: un campo de más convertiría la respuesta en un error.
- **Arrays.** Si el handler devuelve un array, cada elemento se serializa por separado. El esquema declarado es el de un
  elemento.
- **Contrato incumplido.** Si la respuesta no cumple su esquema, el interceptor lanza un `Error` y la respuesta es un
  500 `INTERNAL_ERROR` genérico, con el error registrado en el log ([respuestas de error](10-error-responses.md)). Es un
  fallo del servidor, no del cliente.
- **Mappers.** Los mappers de cada módulo convierten los datos internos a la forma de respuesta
  ([vista de bloques](../05-building-block-view/02-apps-api.md)). El esquema comprueba ese contrato; no sustituye al
  mapper.
- **Fuera del interceptor.** No pasan por él las respuestas de error, que construye el filtro, ni las rutas de Better
  Auth y de la documentación de la API, que no son controladores.
- **Coste.** Cada respuesta con esquema se valida en cada petición, lo que se nota en listados grandes.

## 8.11.3 Esquemas compartidos y fechas

- Todos los esquemas de request y response, incluidos los escalares, viven en `packages/schemas/src/<domain>/`, aunque
  solo los use la API, como los de [salud](09-health-and-shutdown.md): así cualquier aplicación puede consumirlos sin
  moverlos ([vista de bloques](../05-building-block-view/01-packages-schemas.md)). Los que usan varios dominios, como un
  identificador, van en `common/`. Los esquemas internos de una aplicación, como los de las variables de entorno, se
  quedan en ella.
- Cada comprobación de un esquema de petición declara su mensaje para personas (`.min(2, 'Use at least 2 characters')`).
  Los límites que la API también pasa a Better Auth se declaran como constantes junto al esquema (`passwordLength`,
  `usernameLength`), para que los dos apliquen los mismos valores. Los formularios muestran ese mensaje bajo el campo y
  la API lo devuelve en `details` de `VALIDATION_FAILED` ([respuestas de error](10-error-responses.md)).
- El interceptor aplica el esquema en el sentido de entrada, igual que los frontends al leer la respuesta. Por eso un
  esquema de respuesta describe el JSON que se envía: una fecha se declara con `z.iso.datetime()` y el mapper la
  convierte con `toISOString()`. Con `z.date()` la API respondería, pero los frontends no podrían validar la respuesta
  con el mismo esquema.

## 8.11.4 Documentación de las respuestas

`@nestjs/swagger` no lee `@SerializeOptions`. Cada ruta repite el esquema de su respuesta en `@ApiOkResponse` o
`@ApiCreatedResponse` (`standardSchema`, con `isArray: true` si devuelve un array), que lo convierte en su forma de
salida ([documentación de la API](04-api-documentation.md)). Los dos decoradores deben declarar el mismo esquema.
