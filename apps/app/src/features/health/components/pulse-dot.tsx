import { cn } from '@autana/ui/lib/utils'

import type { HealthTone } from '../types/health-status'
import { toneClasses } from '../utils/tone-classes'

/** A dot with a ring that pulses, to show that the status is checked live. Still with reduced motion. */
export function PulseDot({ tone }: { tone: HealthTone }) {
  return (
    <span aria-hidden="true" className="relative flex size-2.5">
      <span
        className={cn(
          'absolute inline-flex size-full animate-ping rounded-full opacity-60 motion-reduce:animate-none',
          toneClasses[tone].dot
        )}
      />
      <span className={cn('relative inline-flex size-2.5 rounded-full', toneClasses[tone].dot)} />
    </span>
  )
}
