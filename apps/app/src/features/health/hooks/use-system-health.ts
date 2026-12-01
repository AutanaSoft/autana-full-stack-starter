import { useQuery } from '@tanstack/react-query'

import { livenessQueryOptions, readinessQueryOptions } from '../api/health-queries'
import type { Dependency } from '../types/health-status'
import {
  getCheckName,
  getCheckStatus,
  getLivenessStatus,
  getOverallStatus,
  getReadinessStatus,
} from '../utils/health-status'

/** Runs both health checks and turns their answers into the statuses that the pages show. */
export function useSystemHealth() {
  const liveness = useQuery(livenessQueryOptions)
  const readiness = useQuery(readinessQueryOptions)

  const livenessStatus = getLivenessStatus(liveness.error)
  const readinessStatus = getReadinessStatus(readiness.data, readiness.error)
  // A failed refresh keeps the previous data: the dependencies are only listed from a successful answer.
  const dependencies: Dependency[] | undefined =
    readiness.data && !readiness.error
      ? Object.entries(readiness.data.details).map(([key, check]) => ({
          key,
          name: getCheckName(key),
          status: getCheckStatus(check.status),
        }))
      : undefined

  return {
    isPending: liveness.isPending || readiness.isPending,
    overall: getOverallStatus(livenessStatus, readinessStatus),
    liveness: livenessStatus,
    readiness: readinessStatus,
    dependencies,
    /** Time of the last answer, or failure, of either check. */
    checkedAt: new Date(
      Math.max(liveness.dataUpdatedAt, liveness.errorUpdatedAt, readiness.dataUpdatedAt, readiness.errorUpdatedAt)
    ),
    refresh: () => {
      void liveness.refetch()
      void readiness.refetch()
    },
    isRefreshing: liveness.isFetching || readiness.isFetching,
  }
}
