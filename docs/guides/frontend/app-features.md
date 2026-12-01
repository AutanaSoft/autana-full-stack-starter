# Añadir una funcionalidad a `apps/app`

Cada funcionalidad declara sus URL, sus rutas y sus páginas, y `src/app/` la monta en el dashboard. La organización y
sus reglas están en la [vista de bloques](../../architecture/05-building-block-view/05-apps-app.md).

Los ejemplos usan una funcionalidad `users`.

## Declarar las URL y las rutas

1. Crea `src/features/users/paths.ts` con las URL absolutas de la funcionalidad, con un prefijo propio:

   ```ts
   export const usersPaths = {
     list: '/users',
   } as const
   ```

2. Crea `src/features/users/routes.tsx` con sus rutas. Cada página se carga con `lazy`:

   ```tsx
   import type { RouteObject } from 'react-router'

   import { usersPaths } from './paths'

   export const usersRoutes: RouteObject[] = [
     {
       path: usersPaths.list,
       handle: { title: 'Users' },
       lazy: { Component: async () => (await import('./pages/users-page')).default },
     },
   ]
   ```

   `handle.title` es el título que muestra la cabecera del dashboard.

## Crear las páginas

1. Crea los organismos en `src/features/users/components/`. Reciben los datos y los handlers por props.
2. Crea las consultas y mutaciones en `src/features/users/api/`.
3. Crea la página en `src/features/users/pages/users-page.tsx`, con exportación por defecto. La página llama a las
   consultas, crea los handlers, declara su `<title>` y renderiza los organismos.

Si las páginas de la funcionalidad comparten una estructura, como unas pestañas, crea la plantilla en `templates/` y un
`pages/layout.tsx` que la renderice con `<Outlet />`. En `routes.tsx`, ese layout es la ruta padre de las páginas.

## Montar la funcionalidad en el dashboard

1. En `src/app/router.tsx`, añade `...usersRoutes` a los hijos del layout del dashboard, antes de la ruta `*`.
2. En `src/app/navigation.tsx`, añade su entrada al menú principal (`navigation`) o, si trata sobre el usuario que ha
   iniciado sesión, al menú del usuario (`userNavigation`):

   ```tsx
   { title: 'Users', url: usersPaths.list, icon: <UsersIcon /> }
   ```

## Verificar

```bash
pnpm turbo run lint typecheck --filter=app
```

Con `pnpm dev` en marcha y una sesión iniciada, la entrada aparece en la barra lateral y `/users` muestra la página
dentro del dashboard.
