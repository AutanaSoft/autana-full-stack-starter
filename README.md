<div align="center">

<img src="docs/assets/autanasoft.png" alt="AutanaSoft" width="320" />

<h1>Autana Full Stack Starter</h1>

<p>Base mínima y tipada para iniciar tu próxima aplicación full stack.</p>

[![CI](https://github.com/AutanaSoft/autana-full-stack-starter/actions/workflows/ci.yml/badge.svg)](https://github.com/AutanaSoft/autana-full-stack-starter/actions/workflows/ci.yml)
![Licencia MIT](https://img.shields.io/badge/licencia-MIT-green)
![Node.js 24+](https://img.shields.io/badge/node-24%2B-339933?logo=nodedotjs&logoColor=white)
![pnpm 11](https://img.shields.io/badge/pnpm-11-F69220?logo=pnpm&logoColor=white)
![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![NestJS 12](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white)
![Astro 7](https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)

</div>

## Qué incluye

Un monorrepo basado en las plantillas de shadcn, listo para clonar y ampliar:

- **Monorrepo** con pnpm workspaces y Turborepo.
- **API** con NestJS sobre Express, compilada con SWC.
- **Sitio público** con Astro: HTML estático por página, con islas de React cuando hacen falta, una landing que presenta
  la plantilla y una página 404.
- **Panel** como SPA con Vite, React Router y TanStack Query, con la estructura del bloque `dashboard-01` de shadcn,
  inicio de sesión y registro conectados a la API, rutas privadas, página de cuenta, estado de la API (System Status),
  una pantalla de error y una página 404.
- **Componentes compartidos** de shadcn/ui sobre Base UI y Tailwind CSS, en `packages/ui`, con convenciones de diseño
  documentadas.
- **Pruebas** de la API con Vitest y Supertest.
- **Calidad** automatizada con oxlint, Prettier, Husky, lint-staged y commitlint, e integración continua con GitHub
  Actions.
- **Documentación** de arquitectura según arc42.

Las versiones y los motivos de cada elección están en la
[estrategia de solución](docs/architecture/04-solution-strategy.md).

## Estructura

| Workspace          | Contenido                                                     |
| ------------------ | ------------------------------------------------------------- |
| `apps/api`         | API REST con NestJS.                                          |
| `apps/desk`        | Aplicación de consola NestJS para Windows.                    |
| `apps/web`         | Páginas públicas con Astro: landing de la plantilla y 404.    |
| `apps/app`         | Panel de control con React, React Router y shadcn/ui.         |
| `packages/ui`      | Componentes base de shadcn/ui, estilos globales y utilidades. |
| `packages/schemas` | Contratos compartidos entre la API y los frontends, con Zod.  |

## Inicio rápido

Necesitas Node.js 24 o superior, pnpm 11 y PostgreSQL. `compose.yaml` incluye un servicio de PostgreSQL para desarrollo;
también puedes usar tu propia instancia.

```bash
pnpm install
cp apps/api/.env.example apps/api/.env   # ajusta DATABASE_URL si no usas compose.yaml
cp apps/app/.env.example apps/app/.env
docker compose up -d                      # opcional
pnpm db:migrate
pnpm dev
```

La API queda en <http://localhost:3000>, el sitio público en <http://localhost:4321> y el panel en
<http://localhost:5173>.

## Documentación

- [Arquitectura](docs/architecture/README.md): objetivos, restricciones y convenciones, estructura, decisiones y
  riesgos.
- [Iniciar un proyecto desde la plantilla](docs/guides/general/new-project.md): qué adaptar al partir de la plantilla y
  qué revisar antes del primer despliegue.
- [Comandos](docs/guides/general/commands.md) (referencia): scripts del monorrepo y hooks de Git.
- [Añadir componentes de shadcn/ui](docs/guides/frontend/shadcn-components.md)
- [Añadir una funcionalidad al panel](docs/guides/frontend/app-features.md): rutas, páginas y menú en `apps/app`.
- [Autenticación](docs/guides/api/authentication.md): cambios de esquema de Better Auth y primer administrador.
- [Esquemas de la API](docs/guides/api/schemas.md): validar peticiones y serializar respuestas con Zod.
- [Contribuir](CONTRIBUTING.md) y [política de seguridad](SECURITY.md).

## Licencia

[MIT](LICENSE) © 2026 AutanaSoft.
