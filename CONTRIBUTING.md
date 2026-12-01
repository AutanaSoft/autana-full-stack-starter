# Contribuir

La plantilla establece la base técnica y las convenciones de un monorrepo full stack. No acepta funcionalidades de
negocio; el alcance está en [`AGENTS.md`](AGENTS.md) y en
[Introducción y objetivos](docs/architecture/01-introduction-and-goals.md).

## Preparar el entorno

Sigue el [inicio rápido](README.md#inicio-rápido). `pnpm install` instala los hooks de Git.

## Proponer un cambio

1. Abre un issue antes de un cambio grande para acordar el enfoque.
2. Crea una rama desde `main`.
3. Escribe los mensajes de commit según la
   [convención](docs/architecture/02-architecture-constraints.md#23-convenciones); `commitlint` la valida.
4. Actualiza la documentación de arquitectura y las guías afectadas por el cambio.
5. Abre un pull request contra `main`. La integración continua debe pasar antes de integrarlo.

Los comandos y los hooks de Git están en la [guía de comandos](docs/guides/general/commands.md).

## Informar de una vulnerabilidad

Sigue la [política de seguridad](SECURITY.md).
