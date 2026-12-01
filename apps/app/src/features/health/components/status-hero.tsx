import { Button } from '@autana/ui/components/button'
import { cn } from '@autana/ui/lib/utils'
import { CircleCheckIcon, CircleXIcon, RefreshCwIcon, TriangleAlertIcon } from 'lucide-react'

import type { HealthStatus, HealthTone } from '../types/health-status'
import { toneClasses } from '../utils/tone-classes'
import { PulseDot } from './pulse-dot'

const heroTones: Record<HealthTone, { panel: string; glow: string; icon: typeof CircleCheckIcon }> = {
  up: {
    panel: 'from-success/15 via-success/5 ring-success/25',
    glow: 'bg-success',
    icon: CircleCheckIcon,
  },
  degraded: {
    panel: 'from-warning/15 via-warning/5 ring-warning/30',
    glow: 'bg-warning',
    icon: TriangleAlertIcon,
  },
  down: {
    panel: 'from-destructive/15 via-destructive/5 ring-destructive/30',
    glow: 'bg-destructive',
    icon: CircleXIcon,
  },
}

type StatusHeroProps = {
  /** Headline for the whole system. */
  status: HealthStatus
  /** Checks that answered as working, out of `total`. */
  passing: number
  total: number
  checkedAt: Date
  refreshIntervalSeconds: number
  onRefresh: () => void
  isRefreshing?: boolean
}

export function StatusHero({
  status,
  passing,
  total,
  checkedAt,
  refreshIntervalSeconds,
  onRefresh,
  isRefreshing = false,
}: StatusHeroProps) {
  const tone = heroTones[status.tone]
  const Icon = tone.icon

  return (
    <section
      className={cn('relative overflow-hidden rounded-2xl bg-linear-to-br to-card p-6 ring-1 md:p-8', tone.panel)}
    >
      {/* Soft light in the corner, in the color of the status. */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -top-24 -right-20 size-72 rounded-full opacity-25 blur-3xl',
          tone.glow
        )}
      />
      <div className="relative flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div
            className={cn(
              'grid size-16 shrink-0 place-items-center rounded-2xl shadow-lg',
              toneClasses[status.tone].solid
            )}
          >
            <Icon className="size-8" />
          </div>
          <div className="grid gap-1.5">
            <p
              className={cn(
                'flex items-center gap-2 text-xs font-semibold tracking-widest uppercase',
                toneClasses[status.tone].text
              )}
            >
              <PulseDot tone={status.tone} />
              Live system status
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">{status.label}</h2>
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground tabular-nums">
                {passing} of {total}
              </span>{' '}
              checks passing · checked at{' '}
              <time dateTime={checkedAt.toISOString()} className="tabular-nums">
                {checkedAt.toLocaleTimeString()}
              </time>{' '}
              · every {refreshIntervalSeconds} s
            </p>
          </div>
        </div>
        <Button size="lg" onClick={onRefresh} disabled={isRefreshing}>
          <RefreshCwIcon className={isRefreshing ? 'animate-spin motion-reduce:animate-none' : undefined} />
          Refresh now
        </Button>
      </div>
    </section>
  )
}
