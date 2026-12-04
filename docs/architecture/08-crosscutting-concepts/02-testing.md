# 8.2 Pruebas

Se aplica a `apps/api` y `apps/desk`. Las pruebas de `desk` verifican el arranque y el cierre del contexto standalone.
Las pruebas end-to-end descritas a continuación se aplican a `apps/api`.

| Tipo       | Archivos                     | Se ejecuta en `turbo test` y `pre-push` | Se ejecuta en la integración continua |
| ---------- | ---------------------------- | --------------------------------------- | ------------------------------------- |
| Unitarias  | `*.spec.ts`, junto al código | Sí                                      | Sí                                    |
| End-to-end | `test/**/*.e2e-spec.ts`      | No                                      | Sí                                    |

Los comandos de cada tipo están en la [guía de comandos](../../guides/general/commands.md).

- Siguen la convención de la [guía de pruebas de NestJS](https://docs.nestjs.com/fundamentals/testing).
- Las pruebas e2e crean la aplicación con `createTestApp()` de `test/support/`, que aplica `app.setup.ts` y las opciones
  de `NestFactory.create()` igual que `main.ts`. Acepta controladores propios de una prueba, como una ruta protegida
  para comprobar el guard de autenticación.
- `test/app/` prueba el comportamiento global de la aplicación, un archivo por aspecto (`cors.e2e-spec.ts`).
  `test/modules/<name>/` refleja `src/modules/<name>/`.
- `vitest.config.e2e.ts` fija en `test.env` las variables que necesitan las pruebas. `ConfigModule` no sobrescribe las
  variables que ya existen en el entorno, así que el `.env` de cada desarrollador no les afecta.
- La integración del correo de autenticación usa PostgreSQL y sustituye el transporte de correo por uno en memoria. La
  [guía de autenticación](../../guides/api/authentication.md#configurar-y-probar-el-correo) describe cómo ejecutarla.
