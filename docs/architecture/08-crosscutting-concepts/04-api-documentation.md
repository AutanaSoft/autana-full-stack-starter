# 8.4 Documentación de la API

Se aplica a `apps/api`. La configuración está en el namespace `openapi` (`src/config/openapi.config.ts`) y el montaje en
`src/common/openapi/setup-openapi.ts`, que `app.setup.ts` llama solo si `OPENAPI_ENABLED` es `true`.

| Ruta                                | Contenido                                                                          |
| ----------------------------------- | ---------------------------------------------------------------------------------- |
| `/v1/openapi.json`                  | Documento OpenAPI que `@nestjs/swagger` genera a partir de los controladores       |
| `/v1/docs`                          | Referencia interactiva de [Scalar](https://scalar.com), que lee `/v1/openapi.json` |
| `/v1/auth/open-api/generate-schema` | Documento OpenAPI de las rutas de Better Auth                                      |
| `/v1/auth/reference`                | Referencia de Scalar de las rutas de Better Auth                                   |

- **Activación.** `OPENAPI_ENABLED` vale `true` por defecto para que la documentación esté disponible en desarrollo. En
  producción se desactiva con `false`, salvo que la documentación de la API deba ser pública. Desactivada, las cuatro
  rutas responden 404.
- **Configuración y montaje.** El namespace solo declara datos: la activación, las rutas, el título y la versión.
  `setup-openapi.ts` construye con ellos el documento (`DocumentBuilder`) y monta las dos rutas
  ([organización del código](08-code-organization.md)).
- **Contenido del documento.** Las rutas salen de los controladores, y los esquemas Zod 4 declarados con
  `@Body({ schema })` se incluyen sin configuración adicional. Los de las respuestas se declaran en cada ruta
  ([serialización](11-validation-and-serialization.md)). El título (`API`) y la versión (`1.0`) son genéricos: cada
  proyecto los ajusta. La versión es la del contrato de la API, independiente de la de `package.json`.
- **Interfaz.** Scalar sustituye a Swagger UI (`ui: false`). Su script se carga desde jsDelivr sin una versión fija, así
  que la página usa la última versión publicada de Scalar ([riesgos](../11-risks-and-technical-debt.md)).
- **CSP de las referencias.** La CSP global ([seguridad HTTP](03-http-security.md)) impediría ejecutar Scalar, así que
  `/v1/docs` y `/v1/auth/reference` envían su propia política (`src/common/openapi/reference-csp.ts`), que sustituye a
  la global solo en esas respuestas. Permite los scripts de Scalar con un nonce, sin `'unsafe-inline'`, y mantiene
  `frame-ancestors 'self'`: las páginas no se pueden incrustar desde otro origen.
  - Repite los valores por defecto de `useSecurityHeaders()`, que NestJS no exporta
    ([riesgos](../11-risks-and-technical-debt.md)).
  - En `/v1/docs` el nonce cambia en cada petición. En `/v1/auth/reference`, Better Auth lo recibe al crear la
    instancia, así que es único por proceso. Es una garantía más débil, aceptada porque la página solo muestra el
    esquema generado a partir de la configuración, nunca contenido de los usuarios.
- **Fuera del router de Nest.** Las dos rutas se registran directamente en el servidor HTTP, como hace
  `SwaggerModule.setup()`. Reciben las cabeceras de seguridad, CORS y compresión, pero no los guards globales: el límite
  de peticiones no se les aplica. El documento no se incluye a sí mismo en `paths`.
- **Autenticación.** El documento declara el esquema `cookie` (cookie `better-auth.session_token`). Los controladores
  protegidos lo referencian con `@ApiCookieAuth()`.
- **Rutas de Better Auth.** `@nestjs/swagger` solo conoce los controladores, y las de Better Auth no lo son
  ([autenticación](06-authentication.md)). Esas rutas se documentan en las rutas predeterminadas del plugin `openAPI()`
  de Better Auth, configurado en `createAuth()`, y no forman parte de `/v1/openapi.json`.
