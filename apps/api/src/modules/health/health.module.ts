import { Module } from '@nestjs/common'
import { TerminusModule } from '@nestjs/terminus'
import { DatabaseHealthIndicator } from './database.health-indicator.js'
import { HealthController } from './health.controller.js'

@Module({
  // On SIGTERM, /ready answers 503 for this long before the app closes, so
  // the load balancer stops sending traffic first. Each deployment adjusts it.
  imports: [TerminusModule.forRoot({ gracefulShutdownTimeoutMs: 1000 })],
  controllers: [HealthController],
  providers: [DatabaseHealthIndicator],
})
export class HealthModule {}
