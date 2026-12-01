import { registerAs, type ConfigType } from '@nestjs/config'
import { z } from 'zod'

/** Environment variables owned by the `database` namespace. */
export const databaseEnvSchema = z.object({
  // Required: a connection string carries credentials, so it has no default.
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
})

function buildDatabaseConfig() {
  const env = databaseEnvSchema.parse(process.env)

  return {
    ...env,
  }
}

export const databaseConfig = registerAs('database', buildDatabaseConfig)

export type DatabaseConfig = ConfigType<typeof databaseConfig>
