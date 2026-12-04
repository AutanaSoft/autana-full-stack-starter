import { z } from 'zod'
import { appEnvSchema } from './app.config.js'
import { authEnvSchema } from './auth.config.js'
import { corsEnvSchema } from './cors.config.js'
import { databaseEnvSchema } from './database.config.js'
import { mailEnvSchema, validateMailTransport } from './mail.config.js'
import { openapiEnvSchema } from './openapi.config.js'
import { throttlerEnvSchema } from './throttler.config.js'

/**
 * Every environment variable the API reads, composed from the schema of each
 * configuration namespace. ConfigModule validates process.env against it at
 * startup, so a missing or invalid variable stops the app before any module
 * is built and the error lists every failing variable at once.
 */
export const envSchema = z
  .object({
    ...appEnvSchema.shape,
    ...authEnvSchema.shape,
    ...corsEnvSchema.shape,
    ...databaseEnvSchema.shape,
    ...mailEnvSchema.shape,
    ...openapiEnvSchema.shape,
    ...throttlerEnvSchema.shape,
  })
  .superRefine(validateMailTransport)
