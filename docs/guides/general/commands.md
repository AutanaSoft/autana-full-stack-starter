# Comandos

Referencia de los scripts del monorrepo y de los hooks de Git. Ejecútalos desde la raíz del repositorio.

- `pnpm dev`: inicia la API, el sitio público y el panel en modo desarrollo.
- `pnpm build`: genera los artefactos de todas las aplicaciones.
- `pnpm typecheck`: comprueba los tipos de todos los workspaces.
- `pnpm lint`: ejecuta oxlint en todos los workspaces. Cada workspace declara su propia dependencia de `oxlint` y su
  `.oxlintrc.json`.
- `pnpm format`: formatea con Prettier todo el repositorio, incluidos los archivos Markdown y los componentes `.astro`.
- `pnpm test`: ejecuta las pruebas unitarias de todos los workspaces.
- `pnpm --filter desk build:sea`: compila `desk` y genera `apps/desk/dist/desk.exe`. Descarga de nodejs.org el
  ejecutable de Windows de la versión y arquitectura (`x64` o `arm64`) del Node.js utilizado y comprueba su SHA-256.
  Requiere acceso a Internet. El ejecutable resultante no está firmado; ejecútalo en Windows para comprobarlo.
- `pnpm --filter api test:e2e`: ejecuta las pruebas end-to-end de la API contra una base PostgreSQL migrada. No forman
  parte de `pnpm test` ni del hook `pre-push`, pero sí de la [integración continua](#integración-continua).

## Base de datos

Se ejecutan desde la raíz o desde `apps/api`, sobre la base de datos de `DATABASE_URL`. Sus reglas están en
[Persistencia](../../architecture/08-crosscutting-concepts/05-persistence.md).

| Comando            | Acción                                                                        |
| ------------------ | ----------------------------------------------------------------------------- |
| `pnpm db:generate` | Genera una migración a partir de los cambios en `schema/`                     |
| `pnpm db:migrate`  | Aplica las migraciones pendientes                                             |
| `pnpm db:push`     | Aplica el esquema directamente, sin migración; solo en bases de datos locales |
| `pnpm db:studio`   | Abre Drizzle Studio para explorar la base de datos                            |

## Hooks de Git

Husky instala los hooks al ejecutar `pnpm install`.

| Hook         | Comando                              | Qué hace                                                                     |
| ------------ | ------------------------------------ | ---------------------------------------------------------------------------- |
| `pre-commit` | `pnpm exec lint-staged`              | Ejecuta oxlint y Prettier solo sobre los archivos preparados para el commit. |
| `commit-msg` | `pnpm exec commitlint --edit "$1"`   | Valida el mensaje del commit.                                                |
| `pre-push`   | `pnpm turbo run lint typecheck test` | Ejecuta linting, comprobación de tipos y pruebas en todo el monorrepo.       |

La única configuración de lint-staged y la configuración compartida de Prettier están en la raíz.

La convención de los mensajes de commit está en las
[convenciones](../../architecture/02-architecture-constraints.md#23-convenciones).

## Integración continua

`.github/workflows/ci.yml` se ejecuta en cada push a `main` y en cada pull request. Instala las dependencias con
`pnpm install --frozen-lockfile` y ejecuta `pnpm turbo run lint typecheck test build`. Antes de
`pnpm --filter api test:e2e`, aplica las migraciones al servicio PostgreSQL del workflow. La configuración de las
pruebas se proporciona por entorno.
