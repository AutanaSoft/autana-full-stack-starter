import type { RouteObject } from 'react-router'

import { homePaths } from './paths'

/** Pages of the home feature. app/router.tsx mounts them in the dashboard. */
export const homeRoutes: RouteObject[] = [
  {
    path: homePaths.root,
    handle: { title: 'Home' },
    lazy: { Component: async () => (await import('./pages/home-page')).default },
  },
]
