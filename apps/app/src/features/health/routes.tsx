import type { RouteObject } from 'react-router'

import { healthPaths } from './paths'

/** Pages of the health feature. app/router.tsx mounts them in the dashboard. */
export const healthRoutes: RouteObject[] = [
  {
    path: healthPaths.systemStatus,
    handle: { title: 'System Status' },
    lazy: { Component: async () => (await import('./pages/system-status-page')).default },
  },
]
