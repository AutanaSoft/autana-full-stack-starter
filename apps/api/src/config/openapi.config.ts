import { registerAs, type ConfigType } from '@nestjs/config'
import { z } from 'zod'

/** Environment variables owned by the `openapi` namespace. */
export const openapiEnvSchema = z.object({
  // Serves the OpenAPI document and its reference page. Disable in production
  // unless the API is meant to be public.
  OPENAPI_ENABLED: z.stringbool().default(true),
})

function buildOpenapiConfig() {
  const env = openapiEnvSchema.parse(process.env)

  return {
    ...env,
    documentPath: 'openapi.json',
    referencePath: 'docs',
    title: 'API',
    version: '1.0',
  }
}

export const openapiConfig = registerAs('openapi', buildOpenapiConfig)

export type OpenapiConfig = ConfigType<typeof openapiConfig>
