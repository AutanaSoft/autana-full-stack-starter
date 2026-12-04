# 7. Vista de despliegue

Esta sección describe dónde se ejecuta cada bloque de construcción. Solo documenta el entorno de desarrollo: el
alojamiento y la forma de desplegar en producción dependen de cada proyecto que parta de la plantilla.

## 7.1 Entorno de desarrollo

Todas las aplicaciones se ejecutan en la máquina del desarrollador con `pnpm dev`. PostgreSQL es un servicio externo a
la API ([contexto](03-context-and-scope.md)): `compose.yaml` lo ofrece como contenedor, que cada desarrollador arranca
cuando lo necesita, o se usa una instancia propia indicada en `DATABASE_URL`.

| Bloque      | Ejecución                                  | Dirección por defecto   |
| ----------- | ------------------------------------------ | ----------------------- |
| `apps/api`  | Node.js (`nest start --watch`)             | `http://localhost:3000` |
| `apps/desk` | Node.js (`nest start --watch`)             | —                       |
| `apps/web`  | Servidor de desarrollo de Astro            | `http://localhost:4321` |
| `apps/app`  | Servidor de desarrollo de Vite             | `http://localhost:5173` |
| PostgreSQL  | Contenedor `postgres:18` de `compose.yaml` | `localhost:5432`        |

- Todas las rutas de la API están bajo `http://localhost:3000/v1`
  ([ruta base](08-crosscutting-concepts/07-api-base-path.md)). La referencia de la API está en
  `http://localhost:3000/v1/docs` y el documento OpenAPI en `http://localhost:3000/v1/openapi.json`
  ([documentación de la API](08-crosscutting-concepts/04-api-documentation.md)).
- Las comprobaciones de salud están en `http://localhost:3000/v1/health` y `http://localhost:3000/v1/ready`
  ([salud y apagado](08-crosscutting-concepts/09-health-and-shutdown.md)).
- `CORS_ORIGINS` permite por defecto las direcciones de `apps/web` y `apps/app`.
- `pnpm db:migrate` aplica las migraciones sobre la base de datos de `DATABASE_URL`
  ([persistencia](08-crosscutting-concepts/05-persistence.md)).
- Las pruebas e2e no necesitan PostgreSQL mientras no consulten la base de datos
  ([pruebas](08-crosscutting-concepts/02-testing.md)).
- Detrás de un proxy inverso, la configuración de la API depende de la topología de cada despliegue
  ([seguridad HTTP](08-crosscutting-concepts/03-http-security.md#831-detrás-de-un-proxy-inverso)).
