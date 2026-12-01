import { registerAs, type ConfigType } from '@nestjs/config'
import { z } from 'zod'

/** Environment variables owned by the `app` namespace. */
export const appEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  // Path under which every route is served: controllers, Better Auth and the
  // API documentation. Leading slash, no trailing slash.
  API_BASE_PATH: z
    .string()
    .regex(/^(\/[a-z0-9-]+)+$/, 'Must start with "/", have no trailing slash and use only a-z, 0-9 and "-"')
    .default('/v1'),
})

function buildAppConfig() {
  return appEnvSchema.parse(process.env)
}

export const appConfig = registerAs('app', buildAppConfig)

export type AppConfig = ConfigType<typeof appConfig>
