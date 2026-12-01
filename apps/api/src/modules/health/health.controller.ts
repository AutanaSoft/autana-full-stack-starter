import { Controller, Get, SerializeOptions } from '@nestjs/common'
import { livenessResponseSchema } from '@autana/schemas/health/liveness-response'
import { readinessResponseSchema } from '@autana/schemas/health/readiness-response'
import { ApiOkResponse } from '@nestjs/swagger'
import { HealthCheck, HealthCheckService } from '@nestjs/terminus'
import { SkipThrottle } from '@nestjs/throttler'
import { AllowAnonymous } from '@thallesp/nestjs-better-auth'
import { DatabaseHealthIndicator } from './database.health-indicator.js'

// Load balancers and orchestrators call these routes often and without a session.
@AllowAnonymous()
@SkipThrottle()
@Controller()
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly database: DatabaseHealthIndicator
  ) {}

  /** Liveness: the process answers. It checks no dependency, since a restart does not fix them. */
  @Get('health')
  @SerializeOptions({ schema: livenessResponseSchema })
  @ApiOkResponse({ standardSchema: livenessResponseSchema })
  live() {
    return { status: 'ok' }
  }

  /** Readiness: the API can serve requests. Answers 503 when a check fails or while shutting down. */
  @Get('ready')
  // Without the Terminus documentation: its 503 body is not the one the API
  // answers, which is the common error body documented for every route.
  @HealthCheck({ swaggerDocumentation: false })
  @SerializeOptions({ schema: readinessResponseSchema })
  @ApiOkResponse({ standardSchema: readinessResponseSchema })
  ready() {
    return this.health.check([() => this.database.isHealthy('database')])
  }
}
