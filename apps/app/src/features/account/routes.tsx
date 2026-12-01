import type { RouteObject } from 'react-router'

import { accountPaths } from './paths'

/** Pages of the account feature. app/router.tsx mounts them in the dashboard. */
export const accountRoutes: RouteObject[] = [
  {
    path: accountPaths.root,
    handle: { title: 'Account' },
    lazy: { Component: async () => (await import('./pages/account-page')).default },
  },
]
