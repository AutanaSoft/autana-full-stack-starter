# 2. Restricciones

## 2.1 Restricciones técnicas

| Restricción                                   | Motivo                                                                                                                                                                                                                                                                                                            |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Node.js 24 o superior                         | Versión mínima de ejecución, por encima de la que requiere Astro 7 (22.23.4). Se declara en `engines` de `package.json` y la usa la integración continua. `@types/node` se mantiene en la misma versión mayor, para que los tipos no admitan APIs posteriores al mínimo; Dependabot ignora sus versiones mayores. |
| PostgreSQL 18 o superior                      | Primera versión con `uuidv7()` nativa, que genera las claves primarias ([9.5](09-architecture-decisions.md#95-uuidv7-generados-por-la-base-de-datos)).                                                                                                                                                            |
| pnpm como gestor de paquetes                  | Los workspaces y el protocolo `workspace:*` dependen de él. La versión se fija en `packageManager`.                                                                                                                                                                                                               |
| TypeScript con módulos ESM en todo el código  | Un solo lenguaje y sistema de módulos en todos los workspaces.                                                                                                                                                                                                                                                    |
| TypeScript 6                                  | El Nest CLI (`@nestjs/cli` 12) depende de `typescript ~6.0.2` y usa la API del compilador, que TypeScript 7.0 no expone. La versión mayor se mantiene hasta que el Nest CLI admita otra; Dependabot ignora las versiones mayores de `typescript`.                                                                 |
| Plantillas de monorrepo de shadcn como origen | `apps/web`, `apps/app` y `packages/ui` conservan su configuración por defecto, salvo lo que exigen las convenciones del repositorio.                                                                                                                                                                              |

## 2.2 Restricciones organizativas

- La plantilla no contiene decisiones de negocio. Lo que depende de un dominio o de un producto concreto queda para cada
  proyecto que parte de ella ([iniciar un proyecto](../guides/general/new-project.md)).

## 2.3 Convenciones

- **Identificadores.** Los nombres nuevos del código, incluidos los de archivos y carpetas, se escriben en inglés.
- **Formato y linting.** Prettier formatea todo el repositorio con una configuración compartida en la raíz, y oxlint
  analiza cada workspace con su `.oxlintrc.json`. Los hooks de Git los aplican
  ([comandos](../guides/general/commands.md#hooks-de-git)).
- **Mensajes de commit.** Siguen [Conventional Commits](https://www.conventionalcommits.org/) con un ámbito obligatorio,
  que commitlint valida (`commitlint.config.mjs`):

  ```text
  <type>(<scope>): <subject>
  ```

  - Ámbitos permitidos: `api`, `web`, `app`, `ui`, `schemas`, `repo` (cambios transversales) y `deps`.
  - El asunto no empieza por mayúscula, por ejemplo: `feat(api): add health endpoint`.

- **Documentación.** La arquitectura (qué es y por qué) se documenta en `docs/architecture/` según arc42, y los
  procedimientos (cómo se hace) en `docs/guides/`. Las reglas para personas y agentes de IA están en `AGENTS.md`.
