# 5. Vista de bloques de construcción

Esta sección describe la descomposición estática del sistema en bloques y su ubicación en el repositorio. Las
tecnologías de cada bloque se detallan en la [estrategia de solución](../04-solution-strategy.md).

## 5.1 Nivel 1: sistema completo

```text
autana-full-stack-starter/
├── apps/
│   ├── api/          # API REST, persistencia y autenticación
│   ├── desk/         # Aplicación de consola independiente
│   ├── web/          # Páginas públicas de información
│   └── app/          # Panel de control
├── packages/
│   ├── ui/           # Componentes de interfaz compartidos
│   └── schemas/      # Contratos compartidos entre aplicaciones
└── docs/
    └── architecture/ # Documentación arc42
```

Dependencias entre los bloques. PostgreSQL es un sistema externo ([contexto](../03-context-and-scope.md)).

```mermaid
flowchart LR
  desk[apps/desk]
  web[apps/web] --> ui[packages/ui]
  app[apps/app] --> ui
  web -- HTTP --> api[apps/api]
  app -- HTTP --> api
  web & app & api --> schemas[packages/schemas]
  api --> db[(PostgreSQL)]
```

### 5.1.1 Motivación

- Cada aplicación desplegable ocupa un directorio en `apps/` y cada pieza reutilizada por varias aplicaciones ocupa un
  paquete en `packages/`.
- `apps/api` es el único propietario de la base de datos. `apps/web` y `apps/app` acceden a los datos a través de su API
  REST, usando los contratos de `packages/schemas`.
- Las páginas públicas y el panel de control son aplicaciones separadas para que se desplieguen y evolucionen de forma
  independiente.

### 5.1.2 Bloques contenidos

| Bloque             | Responsabilidad                                                                   | Depende de                                    |
| ------------------ | --------------------------------------------------------------------------------- | --------------------------------------------- |
| `apps/api`         | Expone la API REST, aplica las reglas de negocio, persiste los datos y autentica. | `packages/schemas`                            |
| `apps/desk`        | Aplicación de consola standalone redistribuible para Windows.                     | —                                             |
| `apps/web`         | Páginas públicas de información.                                                  | `packages/ui`, `packages/schemas`, `apps/api` |
| `apps/app`         | Panel de control para usuarios autenticados.                                      | `packages/ui`, `packages/schemas`, `apps/api` |
| `packages/ui`      | Componentes base de shadcn/ui, estilos globales y utilidades de interfaz.         | —                                             |
| `packages/schemas` | Esquemas de request/response compartidos entre `api`, `web` y `app`.              | —                                             |

## 5.2 Nivel 2

Esta sección define la estructura base de cada bloque: las carpetas y los archivos que se crean al iniciarlo y las
convenciones para los que se añadan después. No incluye módulos ni funcionalidades de negocio; esos se incorporan
siguiendo estas convenciones y las de [organización del código](../08-crosscutting-concepts/08-code-organization.md).

En los árboles, `<name>/`, `<domain>/` y `<feature>/` representan carpetas que se añaden siguiendo la convención, y las
entradas marcadas con `(prevista)` indican dónde va un tipo de archivo que la plantilla todavía no tiene: la carpeta se
crea con el primero.

- [5.2.1 `packages/schemas`](01-packages-schemas.md)
- [5.2.2 `apps/api`](02-apps-api.md)
- [5.2.3 Convenciones comunes a las aplicaciones frontend](03-frontend-conventions.md)
- [5.2.4 `apps/web`](04-apps-web.md)
- [5.2.5 `apps/app`](05-apps-app.md)
