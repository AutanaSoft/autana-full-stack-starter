import { errorCodes } from '@autana/schemas/common/error-response'
import type { ReadinessResponse } from '@autana/schemas/health/readiness-response'

import { ApiError } from '@/lib/api-error'
import type { HealthStatus, ServiceStatus } from '../types/health-status'

type CheckStatus = ReadinessResponse['details'][string]['status']

/** Status of GET health. Any failure means the API cannot be reached. */
export function getLivenessStatus(error: Error | null): ServiceStatus {
  if (error) {
    return {
      tone: 'down',
      label: 'Unreachable',
      description: 'The API did not answer. Check that it is running and that VITE_API_URL points to it.',
    }
  }
  return { tone: 'up', label: 'Operational', description: 'The API process is running and answering requests.' }
}

/** Status of GET ready. A 503 means the API answers but a dependency fails. */
export function getReadinessStatus(data: ReadinessResponse | undefined, error: Error | null): ServiceStatus {
  if (error) {
    if (error instanceof ApiError && error.response.code === errorCodes.serviceUnavailable) {
      return {
        tone: 'down',
        label: 'Not ready',
        description: 'The API answers, but a dependency is down or the API is shutting down.',
      }
    }
    return { tone: 'down', label: 'Unreachable', description: 'The readiness check could not reach the API.' }
  }
  if (data?.status === 'degraded') {
    return { tone: 'degraded', label: 'Degraded', description: 'The API answers, but a dependency reports problems.' }
  }
  return { tone: 'up', label: 'Ready', description: 'The API and its dependencies can serve requests.' }
}

const checkStatuses: Record<CheckStatus, ServiceStatus> = {
  up: { tone: 'up', label: 'Up', description: 'The API reached this dependency.' },
  degraded: { tone: 'degraded', label: 'Degraded', description: 'This dependency answers with problems.' },
  down: { tone: 'down', label: 'Down', description: 'The API could not reach this dependency.' },
}

/** Status of one dependency checked by GET ready. */
export function getCheckStatus(status: CheckStatus): ServiceStatus {
  return checkStatuses[status]
}

/** One headline for the whole system, from the most serious problem found. */
export function getOverallStatus(liveness: HealthStatus, readiness: HealthStatus): HealthStatus {
  if (liveness.tone === 'down') {
    return { tone: 'down', label: 'API unreachable' }
  }
  if (readiness.tone === 'down') {
    return { tone: 'down', label: 'API not ready' }
  }
  if (readiness.tone === 'degraded') {
    return { tone: 'degraded', label: 'Degraded performance' }
  }
  return { tone: 'up', label: 'All systems operational' }
}

/** Name shown for a check key of GET ready (`database` → `Database`). */
export function getCheckName(key: string): string {
  return key.charAt(0).toUpperCase() + key.slice(1)
}
