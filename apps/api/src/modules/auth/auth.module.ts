import { randomBytes } from 'node:crypto'
import { Module } from '@nestjs/common'
import { getDrizzleToken } from '@nestjs/drizzle'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { AuthModule as BetterAuthModule } from '@thallesp/nestjs-better-auth'
import type { NextFunction, Request, Response } from 'express'
import { referenceCsp } from '../../common/openapi/reference-csp.js'
import { appConfig, type AppConfig } from '../../config/app.config.js'
import { authConfig, type AuthConfig } from '../../config/auth.config.js'
import { corsConfig, type CorsConfig } from '../../config/cors.config.js'
import { openapiConfig, type OpenapiConfig } from '../../config/openapi.config.js'
import type { Database } from '../../database/database.js'
import { AUTH_REFERENCE_PATH, createAuth } from './auth.js'

/**
 * Mounts the Better Auth handler on <API_BASE_PATH>/auth and registers a global guard:
 * every route requires a session unless it is marked with `@AllowAnonymous()`
 * or `@OptionalAuth()`.
 */
@Module({
  imports: [
    BetterAuthModule.forRootAsync({
      inject: [getDrizzleToken(), appConfig.KEY, authConfig.KEY, corsConfig.KEY, openapiConfig.KEY, EventEmitter2],
      useFactory: (
        db: Database,
        app: AppConfig,
        auth: AuthConfig,
        cors: CorsConfig,
        openapi: OpenapiConfig,
        events: EventEmitter2
      ) => {
        // Better Auth takes the nonce of its reference page once, in its
        // options, so it is the same for every request of this process,
        // unlike the per-request nonce of /docs. The page only renders the
        // schema built from this configuration, never user content.
        const referenceNonce = randomBytes(16).toString('base64')
        const instance = createAuth(db, app, auth, cors, openapi, referenceNonce, events)
        const referencePath = `${instance.options.basePath}${AUTH_REFERENCE_PATH}`

        return {
          auth: instance,
          // CORS is enabled once, in app.setup.ts, for every route.
          disableTrustedOriginsCors: true,
          // Runs before the Better Auth handler, on its routes only. Replaces
          // the policy that useSecurityHeaders() set, which blocks Scalar.
          middleware: (req: Request, res: Response, next: NextFunction) => {
            if (req.path === referencePath) {
              res.setHeader('Content-Security-Policy', referenceCsp(referenceNonce))
            }
            next()
          },
        }
      },
    }),
  ],
})
export class AuthModule {}
