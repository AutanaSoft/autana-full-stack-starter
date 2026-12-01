import { livenessResponseSchema } from '@autana/schemas/health/liveness-response'
import { readinessResponseSchema } from '@autana/schemas/health/readiness-response'
import { queryOptions } from '@tanstack/react-query'

import { apiClient } from '@/lib/api-client'

/** How often both checks run again while they are shown, in milliseconds. */
export const refetchInterval = 30_000

/** GET health: whether the API process answers. */
export const livenessQueryOptions = queryOptions({
  queryKey: ['health', 'liveness'],
  queryFn: async () => livenessResponseSchema.parse((await apiClient.get('/health')).data),
  refetchInterval,
  // A failure is a status to show, not a glitch to hide: retries would delay it by several seconds.
  retry: false,
})

/** GET ready: whether the API and its dependencies can serve requests. A 503 arrives as an `ApiError`. */
export const readinessQueryOptions = queryOptions({
  queryKey: ['health', 'readiness'],
  queryFn: async () => readinessResponseSchema.parse((await apiClient.get('/ready')).data),
  refetchInterval,
  retry: false,
})
