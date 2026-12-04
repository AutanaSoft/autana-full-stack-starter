import { Navigate, type RouteObject } from 'react-router'

import { authPaths } from './paths'

/** Pages of the auth feature. app/router.tsx mounts them under the auth layout, outside the dashboard. */
// The email link can be opened with or without a dashboard session.
export const verifyEmailRoute: RouteObject = {
  path: authPaths.verifyEmail,
  lazy: { Component: async () => (await import('./pages/verify-email-page')).default },
}

export const authRoutes: RouteObject[] = [
  { path: authPaths.root, element: <Navigate to={authPaths.signIn} replace /> },
  { path: authPaths.signIn, lazy: { Component: async () => (await import('./pages/sign-in-page')).default } },
  { path: authPaths.signUp, lazy: { Component: async () => (await import('./pages/sign-up-page')).default } },
]
