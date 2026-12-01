import { registerAs, type ConfigType } from '@nestjs/config'
import { z } from 'zod'

/** Environment variables owned by the `auth` namespace. */
export const authEnvSchema = z.object({
  // Required: signs and encrypts sessions and tokens, so it has no default.
  // Better Auth asks for at least 32 characters (`openssl rand -base64 32`).
  BETTER_AUTH_SECRET: z.string().min(32),
  // Public URL of the API, used to build absolute URLs and to trust its own origin.
  BETTER_AUTH_URL: z.url().default('http://localhost:3000'),
})

function buildAuthConfig() {
  const env = authEnvSchema.parse(process.env)

  return {
    ...env,
  }
}

export const authConfig = registerAs('auth', buildAuthConfig)

export type AuthConfig = ConfigType<typeof authConfig>
