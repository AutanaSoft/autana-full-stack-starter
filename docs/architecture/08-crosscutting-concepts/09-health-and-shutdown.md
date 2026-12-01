# 8.9 Salud y apagado

Se aplica a `apps/api`. Las rutas están en `src/modules/health/` y usan `@nestjs/terminus`.

| Ruta         | Comprueba                                       | Respuesta                                               |
| ------------ | ----------------------------------------------- | ------------------------------------------------------- |
| `/v1/health` | Que el proceso responde, sin consultar nada más | 200 con `{ "status": "ok" }`                            |
| `/v1/ready`  | Que PostgreSQL responde a `select 1` en 1 s     | 200, o 503 si falla la comprobación o durante el cierre |

- **Dos rutas.** `/v1/health` no depende de PostgreSQL porque reiniciar la API no repara una base de datos caída: un
  orquestador que reinicia al fallar esa ruta solo debe hacerlo cuando el proceso no responde. `/v1/ready` decide si la
  instancia recibe tráfico.
- **Acceso.** Las dos rutas son anónimas (`@AllowAnonymous()`) y no tienen límite de peticiones (`@SkipThrottle()`),
  porque las consultan balanceadores y orquestadores con frecuencia. Están bajo la [ruta base](07-api-base-path.md),
  como el resto de la API.
- **Cuerpo.** Las dos rutas declaran el esquema de su respuesta 200
  ([serialización](11-validation-and-serialization.md)). El de `/v1/ready` (`status` `ok` o `degraded`, y `info`,
  `error` y `details` por comprobación) solo conserva el `status` de cada comprobación. La documentación de Terminus
  (`@HealthCheck()`) está desactivada, porque su respuesta 503 no es la que envía la API: el 503 se documenta con el
  cuerpo de error común, como en el resto de rutas.
- **Errores.** El 503 de `/v1/ready` sigue el [cuerpo de error común](10-error-responses.md), con el código
  `SERVICE_UNAVAILABLE` y sin el resultado de las comprobaciones: la ruta es pública y el error de `pg` revela la
  dirección de la base de datos. Terminus registra en el log el resultado de cada comprobación.
- **Apagado.** `main.ts` activa `enableShutdownHooks()`, así que `SIGTERM` cierra la aplicación de forma ordenada,
  incluido el pool de PostgreSQL. Al recibir la señal, `/v1/ready` responde 503 durante 1 s
  (`gracefulShutdownTimeoutMs`) antes del cierre, para que el balanceador deje de enviar tráfico. Es un valor de partida
  que cada despliegue ajusta a su balanceador.
