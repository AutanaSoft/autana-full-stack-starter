import type { INestApplication } from '@nestjs/common'
import compression from 'compression'
import { requestIdMiddleware } from './common/middleware/request-id.middleware.js'
import { setupOpenApi } from './common/openapi/setup-openapi.js'
import { appConfig, type AppConfig } from './config/app.config.js'
import { corsConfig, type CorsConfig } from './config/cors.config.js'
import { openapiConfig, type OpenapiConfig } from './config/openapi.config.js'

/**
 * Global HTTP setup shared by main.ts and the e2e tests, so tests run the
 * application exactly as it runs in production.
 */
export function setupApp(app: INestApplication) {
  const { API_BASE_PATH } = app.get<AppConfig>(appConfig.KEY)
  const { CORS_ORIGINS, options: corsOptions } = app.get<CorsConfig>(corsConfig.KEY)

  // First of all, so that every response carries the id: preflights, CSRF
  // rejections and the routes of Better Auth included.
  app.use(requestIdMiddleware)
  // CORS goes before CSRF so that CSRF rejections still carry the CORS headers and
  // the frontends can read them (https://docs.nestjs.com/security/csrf).
  app.enableCors(corsOptions)
  app.useSecurityHeaders()
  // The frontends are other origins than the API, and origins allowed by CORS
  // are not trusted for CSRF unless they are listed here as well.
  app.enableCsrfProtection({ trustedOrigins: CORS_ORIGINS })
  app.use(compression())

  // Without options: they would replace the exclusion that the Better Auth
  // module registers for its own routes, which already carry the base path.
  app.setGlobalPrefix(API_BASE_PATH)

  const openapi = app.get<OpenapiConfig>(openapiConfig.KEY)
  if (openapi.OPENAPI_ENABLED) {
    setupOpenApi(app, openapi, API_BASE_PATH)
  }
}
