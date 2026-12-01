import { Skeleton } from '@autana/ui/components/skeleton'
import { useQuery } from '@tanstack/react-query'
import { Navigate, Outlet, useLocation } from 'react-router'

import { homePaths } from '@/features/home/paths'
import { sessionQueryOptions } from '../api/session-query'
import { AuthBrandPanel } from '../components/auth-brand-panel'
import { AuthTemplate } from '../templates/template'
import type { RedirectState } from '../types/redirect-state'

/** The auth pages are only for visitors without a session; with one, returns to the page that sent them to sign-in. */
export default function AuthLayout() {
  const { data: session, isPending, isError, error } = useQuery(sessionQueryOptions)
  const location = useLocation()

  if (isError) {
    throw error
  }
  if (isPending) {
    return <Skeleton className="h-svh w-full rounded-none" />
  }
  if (session) {
    const state = location.state as RedirectState
    return <Navigate to={state?.from ?? homePaths.root} replace />
  }
  return (
    <AuthTemplate aside={<AuthBrandPanel />}>
      <Outlet />
    </AuthTemplate>
  )
}
