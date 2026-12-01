import { Card } from '@autana/ui/components/card'
import { Skeleton } from '@autana/ui/components/skeleton'
import { BoxIcon, DatabaseIcon, GaugeIcon, ServerIcon } from 'lucide-react'

import { refetchInterval } from '../api/health-queries'
import { StatusHero } from '../components/status-hero'
import { StatusTile } from '../components/status-tile'
import { useSystemHealth } from '../hooks/use-system-health'

// Icons for the check keys that the API reports today; any other check gets a generic one.
const checkIcons: Record<string, typeof BoxIcon> = { database: DatabaseIcon }

export default function SystemStatusPage() {
  const health = useSystemHealth()
  const statuses = [health.liveness, health.readiness, ...(health.dependencies ?? []).map(({ status }) => status)]

  return (
    <div className="flex w-full flex-col gap-8">
      <title>System Status</title>
      {health.isPending ? (
        <div className="grid gap-6" aria-busy="true" aria-label="Loading system status">
          <Skeleton className="h-40 rounded-2xl" />
          <div className="grid gap-4 md:grid-cols-3">
            <Skeleton className="h-48" />
            <Skeleton className="h-48" />
            <Skeleton className="h-48" />
          </div>
        </div>
      ) : (
        <>
          <StatusHero
            status={health.overall}
            passing={statuses.filter(({ tone }) => tone === 'up').length}
            total={statuses.length}
            checkedAt={health.checkedAt}
            refreshIntervalSeconds={refetchInterval / 1000}
            onRefresh={health.refresh}
            isRefreshing={health.isRefreshing}
          />
          <section className="grid gap-4" aria-labelledby="services-heading">
            <h2 id="services-heading" className="text-sm font-semibold">
              Services and dependencies
            </h2>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <StatusTile title="API" source="GET /health" icon={<ServerIcon />} status={health.liveness} />
              <StatusTile title="Readiness" source="GET /ready" icon={<GaugeIcon />} status={health.readiness} />
              {health.dependencies ? (
                health.dependencies.map((dependency) => {
                  const Icon = checkIcons[dependency.key] ?? BoxIcon
                  return (
                    <StatusTile
                      key={dependency.key}
                      title={dependency.name}
                      source={`GET /ready · ${dependency.key}`}
                      icon={<Icon />}
                      status={dependency.status}
                    />
                  )
                })
              ) : (
                <Card className="justify-center border border-dashed px-(--card-spacing) text-sm text-muted-foreground ring-0">
                  The API did not report its dependencies. Their status shows again once it is ready.
                </Card>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
