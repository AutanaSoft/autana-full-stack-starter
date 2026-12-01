# 5.2.1 `packages/schemas`

```text
packages/schemas/
├── package.json             # Exports por subruta hacia dist/, sin un punto de entrada que reexporte todo
├── tsconfig.json            # Compila src/ a dist/ con sus declaraciones (ESM, module nodenext)
├── src/
│   ├── auth/                # Un esquema por campo (username, name, email, password) y las peticiones de registro, inicio de sesión y actualización de la cuenta
│   ├── common/              # Esquemas que usan varios dominios
│   │   └── error-response.ts # Cuerpo de las respuestas de error y códigos de partida
│   ├── health/              # Respuestas de GET health y GET ready
│   └── <domain>/            # Esquemas de request/response de un dominio y sus tipos inferidos
└── dist/                    # Salida compilada (generada, no versionada)
```

- Contiene los esquemas de request y response de `apps/api`
  ([esquemas compartidos](../08-crosscutting-concepts/11-validation-and-serialization.md#8113-esquemas-compartidos-y-fechas)).
- Es un paquete compilado: genera su propia salida en `dist/` en lugar de exponer el código fuente
  ([9.2](../09-architecture-decisions.md#92-packagesschemas-como-paquete-compilado)).
- Cada archivo se importa por su subruta: `@autana/schemas/common/error-response`. Cada carpeta de `src/` tiene su
  entrada en `exports` de `package.json`, que se añade al crear un dominio.
- `zod` es una `peerDependency`: cada consumidor lo declara, de modo que el paquete y la aplicación usan la misma
  instancia.
- `dist/` no se versiona. Turborepo compila el paquete antes de `dev`, `lint`, `typecheck` y `test` de sus consumidores
  (`^build`). En desarrollo, `tsc --watch` lo recompila: Vite recoge los cambios, pero `apps/api` necesita reiniciarse,
  porque `nest start --watch` solo vigila su propio código.
