# Autenticación

Procedimientos de mantenimiento de Better Auth en `apps/api`. Las decisiones y sus motivos están en
[Autenticación](../../architecture/08-crosscutting-concepts/06-authentication.md).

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
