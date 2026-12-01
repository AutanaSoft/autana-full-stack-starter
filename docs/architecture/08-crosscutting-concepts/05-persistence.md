# 8.5 Persistencia

Se aplica a `apps/api`, único propietario de la base de datos. Todo lo relativo a Drizzle está en `src/database/`.

- **Tablas.** Se definen en `schema/` con el `pgTable` de `schema/table.ts`, nunca con el de `drizzle-orm/pg-core`. Ese
  constructor (`pgTableCreator(…, 'snake_case')`) declara la opción `casing` en la tabla, así que el ORM y drizzle-kit
  usan los mismos nombres.
- **Nombres.** Los nombres de tabla se escriben en snake_case (`pgTable('user_accounts', …)`), tal como quedan en la
  base de datos. Las claves de las columnas se escriben en camelCase (`createdAt`) y se guardan en snake_case
  (`created_at`) sin indicar el nombre.
- **Identificadores.** La clave primaria es `id: id()`, un `uuid` que genera la base de datos con `uuidv7()`
  ([9.5](../09-architecture-decisions.md#95-uuidv7-generados-por-la-base-de-datos),
  [PostgreSQL 18: funciones UUID](https://www.postgresql.org/docs/18/functions-uuid.html)).
- **Relaciones.** Se declaran para todo el esquema en `relations.ts`, con `defineRelations` de Drizzle 1.0, y
  `DatabaseModule` las registra en el cliente. El tipo `Database` las incluye, de modo que `db.query` queda tipado.
- **Migraciones.** drizzle-kit las genera en `migrations/` comparando `schema/` con la última migración. Se revisa el
  SQL generado antes de versionarlo, sobre todo si renombra tablas o columnas.
- **Configuración de drizzle-kit.** `drizzle.config.ts` obtiene `DATABASE_URL` del namespace `database`
  ([configuración](01-configuration.md)), con la misma validación que la API. drizzle-kit carga el `.env` del directorio
  desde el que se ejecuta, `apps/api`. El archivo se excluye de `tsconfig.build.json` porque importa `drizzle-kit`, que
  es una dependencia de desarrollo.

- **Scripts.** Los scripts `db:*` de drizzle-kit ([comandos](../../guides/general/commands.md#base-de-datos)) existen en
  `apps/api` y en la raíz. Los de la raíz delegan en `apps/api` con `pnpm --filter api`, no con Turborepo: `db:generate`
  y `db:push` pueden hacer preguntas interactivas (por ejemplo, si una columna se ha renombrado), y ninguno de estos
  comandos debe guardarse en caché.
