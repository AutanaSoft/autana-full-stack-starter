# 8.3 Seguridad HTTP

Se aplica a `apps/api`. Los mecanismos se activan en `app.setup.ts`, salvo el límite de peticiones, que es un guard
global de `app.module.ts`.

| Mecanismo              | Implementación                                                    | Configuración                                           |
| ---------------------- | ----------------------------------------------------------------- | ------------------------------------------------------- |
| Cabeceras de seguridad | `app.useSecurityHeaders()`, valores por defecto de Helmet 8       | Sin opciones                                            |
| CSRF                   | `app.enableCsrfProtection()`, basado en Fetch Metadata y `Origin` | `trustedOrigins` = `CORS_ORIGINS`                       |
| Límite de peticiones   | `ThrottlerGuard` de `@nestjs/throttler` como `APP_GUARD`          | Namespace `throttler`: `THROTTLE_TTL`, `THROTTLE_LIMIT` |
| Compresión             | Middleware `compression`                                          | Siempre activa                                          |

- **Cabeceras de seguridad.** `useSecurityHeaders()` envía las cabeceras de Helmet, incluida una Content-Security-Policy
  por defecto, también en las respuestas de error, y elimina `X-Powered-By`
  ([NestJS: Helmet](https://docs.nestjs.com/security/helmet)). La CSP por defecto no afecta a las respuestas JSON. La
  referencia de OpenAPI, que es una página HTML, envía su propia CSP
  ([documentación de la API](04-api-documentation.md)).
- **CSRF.** Rechaza con 403 las peticiones que cambian estado y que el navegador marca como de otro origen
  (`Sec-Fetch-Site`), o cuyo `Origin` no coincide con `Host`
  ([9.4](../09-architecture-decisions.md#94-protección-csrf-con-fetch-metadata-sin-tokens),
  [NestJS: CSRF](https://docs.nestjs.com/security/csrf)).
  - `apps/web` y `apps/app` son orígenes distintos de la API, y los orígenes permitidos por CORS no se aceptan
    automáticamente. Por eso `trustedOrigins` reutiliza `CORS_ORIGINS`: una sola lista define qué orígenes pueden hacer
    peticiones con credenciales.
  - `GET`, `HEAD` y `OPTIONS` nunca se comprueban: sus handlers no deben modificar estado.
  - Las peticiones sin `Origin` ni `Sec-Fetch-Site` (clientes que no son navegadores) se aceptan.
  - Los WebSockets no se comprueban: un gateway que use cookies debe validar el `Origin` del handshake.
- **Rutas de Better Auth.** Reciben todos estos mecanismos salvo el límite de peticiones de `ThrottlerGuard`
  ([autenticación](06-authentication.md)).
- **Límite de peticiones.** Un único límite global por cliente, con valores de partida configurables por entorno.
  `@SkipThrottle()` y `@Throttle()` lo omiten o ajustan por ruta. Los contadores se guardan en memoria: con varias
  instancias, cada una cuenta por separado, y compartirlos requiere otro almacenamiento
  ([riesgos](../11-risks-and-technical-debt.md),
  [NestJS: rate limiting](https://docs.nestjs.com/security/rate-limiting)).
- **Compresión.** Comprime las respuestas de más de 1 kB según `Accept-Encoding`. Con mucho tráfico, la documentación de
  NestJS recomienda delegarla en el proxy inverso ([NestJS: compresión](https://docs.nestjs.com/http/compression)).
  Retiene la salida en búfer, lo que debe tenerse en cuenta en respuestas en flujo como Server-Sent Events.
- **Orden.** El identificador de petición se asigna antes que todo lo demás
  ([respuestas de error](10-error-responses.md)). CORS se registra antes que la protección CSRF para que sus rechazos
  lleven las cabeceras CORS. Como consecuencia, las respuestas a los preflight, que responde el middleware de CORS, no
  llevan las cabeceras de seguridad.

## 8.3.1 Detrás de un proxy inverso

La plantilla no configura `trust proxy`, porque depende de la topología de cada despliegue
([vista de despliegue](../07-deployment-view.md)):

- Sin `trust proxy`, el límite de peticiones ve la dirección del proxy y cuenta a todos los clientes como uno solo. Se
  configura con `app.set('trust proxy', …)` sobre la instancia de Express, indicando la dirección del proxy.
- La protección CSRF compara `Origin` con `Host` e ignora `X-Forwarded-Host`: el proxy debe conservar `Host`, o el
  origen público debe añadirse a `trustedOrigins`.
- Better Auth obtiene la dirección del cliente de `X-Forwarded-For`. Sin un proxy que fije esa cabecera, un cliente
  puede falsearla para eludir su límite de peticiones; con proxy, se revisa `advanced.ipAddress` en `createAuth()`.
- Si el proxy comprime, la compresión de la API es redundante.
