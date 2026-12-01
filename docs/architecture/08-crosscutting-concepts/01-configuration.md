# 8.1 Configuración

Se aplica a `apps/api`. Sus archivos están en `src/config/`.

- Ningún archivo fuera de `config/` lee `process.env`: los módulos reciben la configuración inyectando su namespace.
- Cada `<name>.config.ts` contiene, en este orden:
  - `<name>EnvSchema`: el esquema Zod de las variables de entorno del namespace.
  - `build<Name>Config()`: parsea `process.env` con ese esquema y devuelve las variables y los valores derivados.
  - `<name>Config`: el namespace, registrado con `registerAs('<name>', build<Name>Config)`.
  - `<Name>Config`: su tipo, `ConfigType<typeof <name>Config>`.
- En el namespace, las variables de entorno conservan su nombre (`PORT`, `CORS_ORIGINS`) y los valores derivados se
  nombran en camelCase (`options`, de `cors`). Convertir una variable a su tipo (número, lista, enum) es parte del
  parseo, no un valor derivado.
- La función constructora siempre parsea con el esquema. Después de validar, `@nestjs/config` solo copia en
  `process.env` los textos, números y booleanos, así que leer `process.env` directamente puede devolver un valor sin
  convertir o sin su valor por defecto.
- Solo tienen valor por defecto las variables que no son secretos y cuyo valor sirve en desarrollo. Los secretos y las
  direcciones de servicios (`DATABASE_URL`) son obligatorios.
- Los booleanos se parsean con `z.stringbool()`
  ([texto de la URL](11-validation-and-serialization.md#8111-validación-de-las-peticiones)).
- `env.validation.ts` compone los esquemas de todos los namespaces y `ConfigModule` lo usa como `validationSchema`. Si
  el entorno no es válido, la API no arranca e informa de todas las variables incorrectas a la vez.
- Cada namespace se registra en `load` de `ConfigModule.forRoot` y se consume con su `KEY`:
  - En `main.ts` y `app.setup.ts`: `app.get<<Name>Config>(<name>Config.KEY)`.
  - En un proveedor: `@Inject(<name>Config.KEY) private readonly config: <Name>Config`.
  - En un módulo de terceros: `forRootAsync({ inject: [<name>Config.KEY], useFactory: (config: <Name>Config) => … })`.
- No se usa `ConfigService.get()`: devuelve valores sin tipar y no pasa por los namespaces.
- `.env.example` lista todas las variables. `.env` no se versiona.
