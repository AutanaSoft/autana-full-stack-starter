import type { HealthTone } from '../types/health-status'

/**
 * Classes that carry the color of each tone, from the status tokens of the theme (success, warning, destructive). A
 * solid fill takes the background color for its content, which contrasts in both themes.
 */
export const toneClasses: Record<HealthTone, { dot: string; text: string; soft: string; solid: string }> = {
  up: {
    dot: 'bg-success',
    text: 'text-success',
    soft: 'bg-success/10 text-success',
    solid: 'bg-success text-background',
  },
  degraded: {
    dot: 'bg-warning',
    text: 'text-warning',
    soft: 'bg-warning/10 text-warning',
    solid: 'bg-warning text-background',
  },
  down: {
    dot: 'bg-destructive',
    text: 'text-destructive',
    soft: 'bg-destructive/10 text-destructive',
    solid: 'bg-destructive text-background',
  },
}
