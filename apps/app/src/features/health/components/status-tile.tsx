import { Card, CardFooter } from '@autana/ui/components/card'
import { cn } from '@autana/ui/lib/utils'
import type { ReactNode } from 'react'

import type { ServiceStatus } from '../types/health-status'
import { toneClasses } from '../utils/tone-classes'
import { PulseDot } from './pulse-dot'

type StatusTileProps = {
  title: string
  /** Where the status comes from, such as `GET /health`. */
  source: string
  icon: ReactNode
  status: ServiceStatus
}

/**
 * A status in three sections: icon, status and source. The body grows, so the source sits at the bottom and lines up
 * across the tiles of a row whatever the length of each description.
 */
export function StatusTile({ title, source, icon, status }: StatusTileProps) {
  return (
    <Card className="relative h-full gap-4 transition-shadow hover:shadow-md">
      {/* Strip in the color of the status along the top edge. */}
      <div aria-hidden="true" className={cn('absolute inset-x-0 top-0 h-1', toneClasses[status.tone].dot)} />
      <div className="flex items-start justify-between gap-4 px-(--card-spacing) pt-1">
        <div className={cn('grid size-11 place-items-center rounded-xl [&_svg]:size-5', toneClasses[status.tone].soft)}>
          {icon}
        </div>
        <PulseDot tone={status.tone} />
      </div>
      <div className="grid flex-1 content-start gap-1 px-(--card-spacing)">
        <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">{title}</p>
        <p className={cn('text-2xl font-semibold tracking-tight', toneClasses[status.tone].text)}>{status.label}</p>
        <p className="text-sm text-muted-foreground">{status.description}</p>
      </div>
      <CardFooter className="py-3">
        <code className="font-mono text-xs text-muted-foreground">{source}</code>
      </CardFooter>
    </Card>
  )
}
