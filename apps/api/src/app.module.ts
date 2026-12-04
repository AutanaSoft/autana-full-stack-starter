import { Module, StandardSchemaSerializerInterceptor } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE, Reflector } from '@nestjs/core'
import { EventEmitterModule } from '@nestjs/event-emitter'
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler'
import { ApiExceptionFilter } from './common/filters/api-exception.filter.js'
import { createValidationPipe } from './common/pipes/validation.pipe.js'
import { appConfig } from './config/app.config.js'
import { authConfig } from './config/auth.config.js'
import { corsConfig } from './config/cors.config.js'
import { databaseConfig } from './config/database.config.js'
import { envSchema } from './config/env.validation.js'
import { mailConfig } from './config/mail.config.js'
import { openapiConfig } from './config/openapi.config.js'
import { throttlerConfig, type ThrottlerConfig } from './config/throttler.config.js'
import { DatabaseModule } from './database/database.module.js'
import { AuthModule } from './modules/auth/auth.module.js'
import { EmailModule } from './modules/email/email.module.js'
import { HealthModule } from './modules/health/health.module.js'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envSchema,
      load: [appConfig, authConfig, corsConfig, databaseConfig, mailConfig, openapiConfig, throttlerConfig],
    }),
    ThrottlerModule.forRootAsync({
      inject: [throttlerConfig.KEY],
      useFactory: (config: ThrottlerConfig) => config.options,
    }),
    DatabaseModule,
    EventEmitterModule.forRoot(),
    AuthModule,
    EmailModule,
    HealthModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_PIPE, useFactory: createValidationPipe },
    // Without a default schema: only the responses of the routes that declare
    // one with @SerializeOptions({ schema }) go through it.
    {
      provide: APP_INTERCEPTOR,
      inject: [Reflector],
      useFactory: (reflector: Reflector) => new StandardSchemaSerializerInterceptor(reflector),
    },
    { provide: APP_FILTER, useClass: ApiExceptionFilter },
  ],
})
export class AppModule {}
