# 5.2.2 `apps/api`

```text
apps/api/
├── .env.example                     # Todas las variables de entorno, con valores de desarrollo
├── nest-cli.json
├── tsconfig.json
├── tsconfig.build.json
├── vitest.config.ts                 # Pruebas unitarias (*.spec.ts)
├── vitest.config.e2e.ts             # Pruebas end-to-end (*.e2e-spec.ts) y su entorno fijo
├── .oxlintrc.json
├── src/
│   ├── main.ts                      # Punto de arranque: crea e inicia la aplicación, sin lógica
│   ├── app.module.ts                # Compone los módulos, la configuración y los proveedores globales
│   ├── app.setup.ts                 # Configuración de la instancia, compartida por main.ts y las pruebas e2e
│   ├── config/                      # Único lugar que lee process.env
│   │   ├── env.validation.ts        # Compone los esquemas de los namespaces y valida el entorno al arrancar
│   │   └── <name>.config.ts         # Un namespace: esquema de sus variables, función constructora y registerAs (app, cors, database…)
│   ├── database/                    # Base de los demás módulos, como config/; por eso queda fuera de modules/
│   │   ├── database.module.ts       # Registra Drizzle (node-postgres) con la URL del namespace database
│   │   ├── database.ts              # Tipo Database, que se inyecta con @InjectDrizzle()
│   │   ├── drizzle.config.ts        # Configuración de drizzle-kit (excluida del build)
│   │   ├── relations.ts             # Relaciones de todas las tablas (defineRelations), registradas en el cliente
│   │   ├── migrations/              # Migraciones SQL generadas a partir de schema/ (versionadas)
│   │   └── schema/                  # Definición de las tablas
│   │       ├── table.ts             # Constructor de tablas en snake_case y clave primaria UUIDv7
│   │       └── auth.ts              # Tablas de Better Auth: users, sessions, accounts, verifications
│   ├── common/                      # Piezas transversales sin reglas de negocio que usan varios módulos
│   │   ├── decorators/              # (prevista) Añaden metadatos o extraen parámetros; no consultan datos
│   │   ├── errors/                  # (prevista) Clases de error compartidas por varios módulos
│   │   ├── filters/                 # Filtros globales de excepciones
│   │   │   └── api-exception.filter.ts # Cuerpo de error común de las rutas de NestJS
│   │   ├── middleware/              # Middleware global
│   │   │   └── request-id.middleware.ts # Identificador único de cada petición
│   │   ├── openapi/                 # Montaje del documento OpenAPI y CSP de las referencias de Scalar
│   │   └── pipes/                   # Pipes globales de validación y transformación
│   │       └── validation.pipe.ts   # Validación con esquemas y error VALIDATION_FAILED
│   └── modules/                     # Un módulo por capacidad, de negocio o de integración
│       ├── auth/                    # Módulo de partida: Better Auth, sesiones y protección de rutas
│       │   ├── auth.module.ts       # Monta Better Auth en <API_BASE_PATH>/auth y registra el guard global
│       │   └── auth.ts              # createAuth(): instancia de Better Auth y su tipo Auth
│       ├── email/                  # Listeners de correo transaccional, transporte y plantillas
│       ├── health/                  # Módulo de partida: salud del servicio y de sus dependencias
│       │   ├── health.module.ts     # Registra Terminus con el retardo de apagado
│       │   ├── health.controller.ts # GET health (proceso activo) y GET ready (dependencias disponibles)
│       │   └── database.health-indicator.ts # select 1 contra PostgreSQL, con tiempo máximo
│       └── <name>/
│           ├── <name>.module.ts     # Declaración del módulo; solo exporta lo que otros inyectan
│           ├── <name>.controller.ts # Rutas HTTP: lee la petición y llama a un servicio
│           ├── services/            # Casos de uso y reglas de negocio, sin dependencias de HTTP
│           ├── repositories/        # Acceso a datos
│           ├── mappers/             # Conversión de los datos internos a la forma de respuesta
│           ├── guards/              # Guards que solo usa este módulo
│           ├── decorators/          # Decoradores que solo usa este módulo
│           ├── middleware/          # Middleware que solo usa este módulo
│           ├── pipes/               # Pipes que solo usa este módulo
│           └── filters/             # Filtros que solo usa este módulo
└── test/
    ├── support/                     # Utilidades de las pruebas e2e: arranque de la aplicación, datos de prueba
    ├── app/                         # Pruebas e2e del comportamiento global (CORS, límite de peticiones, CSRF…)
    └── modules/
        └── <name>/                  # Pruebas e2e de un módulo de src/modules/
```

- `app.setup.ts` permite que las pruebas e2e arranquen la aplicación igual que en producción. Solo contiene lo que
  NestJS aplica sobre la instancia de la aplicación: identificador de petición, CORS, cabeceras de seguridad, protección
  CSRF, compresión, prefijo global y documentación OpenAPI. Los pipes, filtros y guards globales (como el de límite de
  peticiones) y el interceptor de serialización se registran en `app.module.ts` como `APP_PIPE`, `APP_FILTER`,
  `APP_GUARD` y `APP_INTERCEPTOR`: así pueden inyectar configuración y las pruebas los cargan con el módulo, sin pasar
  por `app.setup.ts`.
- `DatabaseModule` registra Drizzle con `@nestjs/drizzle`, que crea el cliente, lo hace inyectable en toda la aplicación
  y cierra el pool al apagarla. `database.ts` solo declara el tipo `Database` que reciben los repositorios. El esquema,
  las migraciones y la configuración de drizzle-kit también viven en `database/`; sus convenciones están en
  [Persistencia](../08-crosscutting-concepts/05-persistence.md).
- `HealthModule` expone las comprobaciones de salud con `@nestjs/terminus`. Sus reglas están en
  [Salud y apagado](../08-crosscutting-concepts/09-health-and-shutdown.md).
- `AuthModule` envuelve el módulo de `@thallesp/nestjs-better-auth`. La instancia de Better Auth se crea con
  `createAuth()` dentro de su factory, porque el cliente de Drizzle y la configuración llegan por inyección de
  dependencias. Sus reglas están en [Autenticación](../08-crosscutting-concepts/06-authentication.md).
- `EmailModule` escucha los eventos de [Autenticación](../08-crosscutting-concepts/06-authentication.md) y renderiza las
  plantillas con `@nestjs/mail`. Selecciona SMTP o Resend al arrancar. Los listeners envían en segundo plano y registran
  los fallos sin incluir destinatarios ni enlaces. Los eventos se mantienen en memoria y pueden perderse al reiniciar el
  proceso.
- Los módulos de negocio se añaden en `modules/` con la estructura de `<name>/`.
- Los módulos reciben la configuración inyectando su namespace; las reglas están en
  [Configuración](../08-crosscutting-concepts/01-configuration.md).
- Las pruebas siguen la organización de `test/` descrita en [Pruebas](../08-crosscutting-concepts/02-testing.md).
- Una pieza entra en `common/` solo si la usan varios módulos o toda la aplicación; si la usa un único módulo, vive en
  ese módulo. `common/` no contiene reglas de negocio ni un módulo `CommonModule` que importen todos los demás.
- Un módulo contiene solo las subcarpetas que necesita.
- Un módulo no importa otro módulo de negocio para leer sus datos ni depende de él de forma circular.
