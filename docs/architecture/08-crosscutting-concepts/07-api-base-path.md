# 8.7 Ruta base de la API

Se aplica a `apps/api`. `API_BASE_PATH`, del namespace `app`, es la ruta bajo la que se sirve toda la API. Vale `/v1`
por defecto; debe empezar por `/`, sin `/` final, y usar solo `a-z`, `0-9` y `-`.

Las rutas de la API se registran por tres vías distintas, y el prefijo global de NestJS solo cubre la primera. Por eso
cada una aplica la ruta base por su cuenta:

| Rutas                                    | Cómo reciben la ruta base                                                               |
| ---------------------------------------- | --------------------------------------------------------------------------------------- |
| Controladores                            | `app.setGlobalPrefix(API_BASE_PATH)` en `app.setup.ts`                                  |
| Better Auth                              | `basePath` en `createAuth()`: la ruta base seguida de `/auth`                           |
| Documento OpenAPI y referencia de Scalar | `setupOpenApi()` antepone la ruta base a las dos rutas que registra en el servidor HTTP |

- Fuera de la ruta base no se sirve ninguna ruta: `/` responde 404. Un proxy inverso puede enrutar toda la API con una
  sola regla.
- `@thallesp/nestjs-better-auth` excluye su `basePath` del prefijo global al construir el módulo. `setGlobalPrefix()` se
  llama sin opciones, porque con `exclude` sustituiría esa exclusión y las rutas de Better Auth quedarían con el prefijo
  dos veces.
- Las cabeceras de seguridad, CORS, CSRF, la compresión y el límite de peticiones no dependen de la ruta y no cambian.
- Los clientes incluyen la ruta base en la URL de la API. El cliente de Better Auth de `apps/app` usa esa URL seguida de
  `/auth` como `baseURL`: una dirección que ya incluye una ruta se usa tal cual, sin el `basePath` por defecto
  (`/api/auth`).
- Es un prefijo único, no un mecanismo de versiones: no permite que `/v1` y `/v2` convivan.
