import { Skeleton } from '@autana/ui/components/skeleton'
import { useQuery } from '@tanstack/react-query'
import { Navigate, Outlet, type UIMatch, useLocation, useMatches } from 'react-router'

import { AppSidebar } from '@/components/app-sidebar'
import { sessionQueryOptions } from '@/features/auth/api/session-query'
import { useSignOut } from '@/features/auth/api/use-sign-out'
import { authPaths } from '@/features/auth/paths'
import type { RedirectState } from '@/features/auth/types/redirect-state'
import { DashboardTemplate } from '@/templates/dashboard-template'
import { navigation, userNavigation } from './navigation'

/** Title of the deepest route that declares one in its `handle` (`handle: { title }`). */
function getHeaderTitle(matches: UIMatch[]) {
  for (const { handle } of matches.toReversed()) {
    if (typeof handle === 'object' && handle !== null && 'title' in handle && typeof handle.title === 'string') {
      return handle.title
    }
  }
  return undefined
}

/** Private area: every feature except auth is shown here. Without a session, sends the visitor to sign-in. */
export default function DashboardLayout() {
  const { data: session, isPending, isError, error } = useQuery(sessionQueryOptions)
  const signOut = useSignOut()
  const location = useLocation()
  const matches = useMatches()

  if (isError) {
    throw error
  }
  if (isPending) {
    return <Skeleton className="h-svh w-full rounded-none" />
  }
  if (!session) {
    return <Navigate to={authPaths.signIn} replace state={{ from: location } satisfies RedirectState} />
  }
  return (
    <DashboardTemplate
      title={getHeaderTitle(matches)}
      sidebar={
        <AppSidebar
          variant="inset"
          navigation={navigation}
          userNavigation={userNavigation}
          user={session.user}
          onSignOut={() => signOut.mutate()}
          isSigningOut={signOut.isPending}
        />
      }
    >
      <Outlet />
    </DashboardTemplate>
  )
}
