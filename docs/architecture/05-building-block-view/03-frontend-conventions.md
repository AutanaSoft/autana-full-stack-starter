# 5.2.3 Convenciones comunes a las aplicaciones frontend

`apps/web` y `apps/app` parten de distintas plantillas de shadcn, pero organizan igual el código compartido y las
funcionalidades. Las secciones de cada aplicación describen su estructura propia.

```text
apps/<app>/src/
├── components/                      # Componentes usados por varias funcionalidades
├── hooks/                           # Hooks compartidos
├── lib/                             # Clientes configurados
└── features/
    └── <feature>/                   # Todo lo de una funcionalidad, solo en las carpetas que necesite
        ├── api/                     # Llamadas a la API y hooks de consulta
        ├── components/              # Organismos: secciones de interfaz que reciben los datos por props
        ├── hooks/                   # Hooks propios
        ├── types/                   # Tipos propios
        └── utils/                   # Funciones auxiliares propias
```

- Una página combina funcionalidades y componentes compartidos; no contiene lógica reutilizable.
- Las dependencias fluyen en un solo sentido: código compartido (`components/`, `hooks/`, `lib/`) → `features/` →
  páginas. Una funcionalidad no importa de otra; las páginas son las que las combinan.
- `components/`, `hooks/` y `lib/` siguen los alias definidos en el `components.json` de cada aplicación, que es donde
  el CLI de shadcn deposita los archivos generados.
- Los componentes base viven en `packages/ui`; cada aplicación solo contiene composiciones propias.
- `lib/api-client.ts` envía la cookie de sesión (`withCredentials`), porque la API es otro origen, y convierte las
  respuestas de error de la API en un `ApiError` (`lib/api-error.ts`) validado con el
  [esquema común](../08-crosscutting-concepts/10-error-responses.md). Los demás fallos, como un error de red, conservan
  el error original de Axios.
