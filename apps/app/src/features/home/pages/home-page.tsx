import { Skeleton } from '@autana/ui/components/skeleton'
import { useSuspenseQuery } from '@tanstack/react-query'
import { ActivityIcon, BookOpenIcon, CircleUserRoundIcon } from 'lucide-react'

import { accountPaths } from '@/features/account/paths'
import { sessionQueryOptions } from '@/features/auth/api/session-query'
import { StatusPill } from '@/features/health/components/status-pill'
import { useSystemHealth } from '@/features/health/hooks/use-system-health'
import { healthPaths } from '@/features/health/paths'
import { GettingStarted } from '../components/getting-started'
import { type QuickLink, QuickLinks } from '../components/quick-links'
import { TechStack } from '../components/tech-stack'
import { WelcomeHero } from '../components/welcome-hero'

const quickLinks: QuickLink[] = [
  {
    title: 'System Status',
    description: 'Live health of the API and its dependencies.',
    icon: <ActivityIcon />,
    href: healthPaths.systemStatus,
  },
  {
    title: 'Account',
    description: 'Your username, name and email.',
    icon: <CircleUserRoundIcon />,
    href: accountPaths.root,
  },
  {
    title: 'API reference',
    description: 'Interactive OpenAPI reference of the REST API.',
    icon: <BookOpenIcon />,
    // Served by the API under its base path, which VITE_API_URL already includes.
    href: `${import.meta.env.VITE_API_URL}/docs`,
    external: true,
    note: 'Available when OPENAPI_ENABLED is true in the API.',
  },
]

export default function HomePage() {
  // The dashboard layout only renders its pages with a session, so the query is already resolved here.
  const { data: session } = useSuspenseQuery(sessionQueryOptions)
  const health = useSystemHealth()

  return (
    <div className="flex w-full flex-col gap-8">
      <title>Home</title>
      <WelcomeHero
        name={session?.user.name ?? ''}
        aside={
          health.isPending ? (
            <Skeleton className="h-8 w-48 rounded-full" />
          ) : (
            <StatusPill status={health.overall} href={healthPaths.systemStatus} />
          )
        }
      />
      <QuickLinks links={quickLinks} />
      <TechStack />
      <GettingStarted />
    </div>
  )
}
