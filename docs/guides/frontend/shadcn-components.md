# Añadir componentes de shadcn/ui

Los componentes base se comparten desde `packages/ui`
([convenciones comunes](../../architecture/05-building-block-view/03-frontend-conventions.md)).

Ejecuta el CLI desde la raíz apuntando a la aplicación que va a usar el componente (`apps/app` o `apps/web`):

```bash
pnpm dlx shadcn@latest add button -c apps/app
```

Si el componente depende de otros que ya existen en `packages/ui`, el CLI pregunta si los sobrescribe. Responde que no:
la versión del repositorio ya tiene el formato del proyecto y puede incluir cambios locales.

El CLI genera los archivos con su propio formato. Formatea los componentes nuevos con Prettier:

```bash
pnpm exec prettier --write packages/ui/src/components
```

Los componentes base se guardan en `packages/ui/src/components` y se importan desde el paquete `@autana/ui`:

```tsx
import { Button } from '@autana/ui/components/button'
```

Los bloques, como `dashboard-01`, se guardan en `src/components` de la aplicación. En `apps/app`, la parte que solo usa
una funcionalidad se mueve a esa funcionalidad
([organización de `apps/app`](../../architecture/05-building-block-view/05-apps-app.md)).
