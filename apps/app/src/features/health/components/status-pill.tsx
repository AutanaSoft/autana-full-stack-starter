import { ArrowRightIcon } from 'lucide-react'
import { Link } from 'react-router'

import type { HealthStatus } from '../types/health-status'
import { PulseDot } from './pulse-dot'

type StatusPillProps = {
  /** Headline for the whole system. */
  status: HealthStatus
  /** Page with the detail of each check. */
  href: string
}

/** The system status in one line, as a link to its detail. */
export function StatusPill({ status, href }: StatusPillProps) {
  return (
    <Link
      to={href}
      className="group inline-flex items-center gap-2 rounded-full bg-background/80 px-3 py-1.5 text-sm font-medium shadow-sm ring-1 ring-foreground/10 backdrop-blur transition-colors outline-none hover:bg-background focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <PulseDot tone={status.tone} />
      {status.label}
      <ArrowRightIcon className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
    </Link>
  )
}
