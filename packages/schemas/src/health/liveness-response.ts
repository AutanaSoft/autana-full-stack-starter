import { z } from 'zod'

/** Body of GET health: the process answers. */
export const livenessResponseSchema = z.object({ status: z.literal('ok') })

export type LivenessResponse = z.infer<typeof livenessResponseSchema>
