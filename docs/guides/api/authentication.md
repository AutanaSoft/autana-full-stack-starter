# Autenticación

Procedimientos de mantenimiento de Better Auth en `apps/api`. Las decisiones y sus motivos están en
[Autenticación](../../architecture/08-crosscutting-concepts/06-authentication.md).

## Configurar y probar el correo

1. Copia la configuración de correo de [`apps/api/.env.example`](../../../apps/api/.env.example) a `apps/api/.env`.
2. Arranca `docker compose up -d postgres mailpit` y aplica las migraciones con `pnpm --filter api db:migrate`.
3. Arranca la API y `apps/app` y registra un usuario de prueba. Abre el buzón local de Mailpit en
   <http://localhost:8025>, sigue el enlace y pulsa **Verify email**. La app te lleva a **Account**, donde el correo
   aparece como **Verified**. Si abriste el enlace sin sesión, inicia sesión para llegar a **Account**.
4. Para probar la recuperación mediante la API, envía `email` y un `redirectTo` permitido por `CORS_ORIGINS` a
   `POST /v1/auth/request-password-reset`. Abre el enlace recibido y envía el `token` de la redirección junto con
   `newPassword` a `POST /v1/auth/reset-password`. Comprueba que llega el aviso de restablecimiento.

Si la app se publica en otro origen, ajusta `APP_PUBLIC_ORIGIN` e inclúyelo en `CORS_ORIGINS` para que el navegador
pueda llamar a la API desde la página de verificación.

El transporte predeterminado usa SMTP. Define `SMTP_URL` con el relay del entorno. Para Resend, establece
`MAIL_TRANSPORT=resend` y `RESEND_API_KEY`. Usa en `MAIL_FROM` una dirección que autorice el proveedor y reinicia la API
para aplicar cambios en la configuración.

Para ejecutar las pruebas de integración del correo, usa `pnpm --filter api test:e2e` con una base de pruebas migrada.
Puedes seleccionar esa base mediante `DATABASE_URL`.

## Trasladar cambios de esquema

Al actualizar Better Auth o añadir un plugin:

1. Crea en `apps/api` un archivo temporal que exporte `auth = betterAuth({ … })` con los mismos plugins y opciones de
   esquema que `createAuth()`.
2. Genera el esquema con el CLI de Better Auth (paquete `auth`, dependencia de desarrollo de `apps/api`) en un archivo
   aparte, sin sobrescribir el actual:

   ```bash
   pnpm --filter api exec auth generate --config <archivo-temporal> --adapter drizzle --dialect postgresql --output <salida>
   ```

3. Compara la salida con `src/database/schema/auth.ts` y traslada las diferencias adaptadas a las convenciones de
   [persistencia](../../architecture/08-crosscutting-concepts/05-persistence.md). Después, elimina el archivo temporal y
   la salida.
4. Genera la migración con `pnpm db:generate` ([comandos](../general/commands.md#base-de-datos)) y revisa el SQL.

## Activar una función desactivada

`disabledPaths`, en `src/modules/auth/auth.ts`, agrupa las rutas desactivadas por función. Al configurar una de esas
funciones, quita su grupo de la lista.

## Asignar el primer administrador

Actualiza a `admin` la columna `role` de la fila del usuario en la tabla `users`:

```sql
UPDATE users SET role = 'admin' WHERE email = '<email>';
```
