import { createBrowserRouter } from 'react-router'

import { accountRoutes } from '@/features/account/routes'
import { authRoutes, verifyEmailRoute } from '@/features/auth/routes'
import { healthRoutes } from '@/features/health/routes'
import { homeRoutes } from '@/features/home/routes'
import ErrorBoundary from './error-boundary'
import HydrateFallback from './hydrate-fallback'

// Each feature declares its routes; this file decides where they are mounted. Pages and layouts are loaded on demand,
// so each gets its own chunk. The root route is not lazy: it must render while the first chunks download and when one
// of them fails to load. A dashboard route declares the title of the header in `handle: { title }`.
export const router = createBrowserRouter([
  {
    ErrorBoundary,
    HydrateFallback,
    children: [
      verifyEmailRoute,
      // Public area, with its own design.
      {
        lazy: { Component: async () => (await import('@/features/auth/pages/layout')).default },
        children: authRoutes,
      },
      // Private area: the dashboard. Every other feature is mounted here, and its menu entry goes in navigation.tsx.
      {
        lazy: { Component: async () => (await import('./dashboard-layout')).default },
        children: [
          ...homeRoutes,
          ...healthRoutes,
          ...accountRoutes,
          {
            path: '*',
            handle: { title: 'Page not found' },
            lazy: { Component: async () => (await import('./not-found-page')).default },
          },
        ],
      },
    ],
  },
])
