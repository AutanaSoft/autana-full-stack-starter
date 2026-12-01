import { registerAs, type ConfigType } from '@nestjs/config'
import type { ThrottlerModuleOptions } from '@nestjs/throttler'
import { z } from 'zod'

/** Environment variables owned by the `throttler` namespace. */
export const throttlerEnvSchema = z.object({
  // Window length in milliseconds.
  THROTTLE_TTL: z.coerce.number().int().positive().default(60_000),
  // Requests allowed per client and window.
  THROTTLE_LIMIT: z.coerce.number().int().positive().default(100),
})

function buildThrottlerConfig() {
  const env = throttlerEnvSchema.parse(process.env)

  // Counters live in memory: limits apply per instance, not across instances.
  const options: ThrottlerModuleOptions = {
    throttlers: [{ ttl: env.THROTTLE_TTL, limit: env.THROTTLE_LIMIT }],
  }

  return {
    ...env,
    options,
  }
}

export const throttlerConfig = registerAs('throttler', buildThrottlerConfig)

export type ThrottlerConfig = ConfigType<typeof throttlerConfig>
