import { z } from 'zod'

/**
 * Result of each check, by key. Only the status goes out: the route is public,
 * and the data of a check can reveal internal details.
 */
const checkResultsSchema = z.record(z.string(), z.object({ status: z.enum(['up', 'degraded', 'down']) }))

/**
 * Body of GET ready when it answers 200. Terminus answers the other statuses
 * with a 503, which goes out as the common error body.
 */
export const readinessResponseSchema = z.object({
  status: z.enum(['ok', 'degraded']),
  info: checkResultsSchema.optional(),
  error: checkResultsSchema.optional(),
  details: checkResultsSchema,
})

export type ReadinessResponse = z.infer<typeof readinessResponseSchema>
