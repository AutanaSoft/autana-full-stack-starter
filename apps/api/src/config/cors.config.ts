import type { CorsOptions } from '@nestjs/common'
import { registerAs, type ConfigType } from '@nestjs/config'
import { z } from 'zod'
import { REQUEST_ID_HEADER } from '../common/middleware/request-id.middleware.js'

/** Environment variables owned by the `cors` namespace. */
export const corsEnvSchema = z.object({
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:4321,http://localhost:5173')
    .transform((value) => value.split(',').map((origin) => origin.trim()))
    .pipe(z.array(z.url())),
})

function buildCorsConfig() {
  const env = corsEnvSchema.parse(process.env)

  // An explicit origin list is what makes `credentials: true` safe: with
  // `origin: true` any site could send authenticated requests
  // (https://docs.nestjs.com/security/cors).
  const options: CorsOptions = {
    origin: env.CORS_ORIGINS,
    credentials: true,
    // Lets the frontends read the id of any response, not only of errors.
    exposedHeaders: [REQUEST_ID_HEADER],
  }

  return {
    ...env,
    options,
  }
}

export const corsConfig = registerAs('cors', buildCorsConfig)

export type CorsConfig = ConfigType<typeof corsConfig>
