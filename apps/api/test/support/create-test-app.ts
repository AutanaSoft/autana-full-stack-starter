import type { INestApplication, Type } from '@nestjs/common'
import { MailTransport } from '@nestjs/mail'
import { Test } from '@nestjs/testing'
import type { App } from 'supertest/types.js'
import { AppModule } from '../../src/app.module.js'
import { setupApp } from '../../src/app.setup.js'

/**
 * Creates the application as main.ts does, without listening on a port.
 * `controllers` adds routes that only a test needs, such as a protected route
 * to check the global auth guard.
 */
export async function createTestApp(
  controllers: Type[] = [],
  mailTransport?: MailTransport
): Promise<INestApplication<App>> {
  const builder = Test.createTestingModule({
    imports: [AppModule],
    controllers,
  })
  if (mailTransport) builder.overrideProvider(MailTransport).useValue(mailTransport)
  const moduleRef = await builder.compile()

  // Same as main.ts: Better Auth needs the raw body of its routes.
  const app = moduleRef.createNestApplication<INestApplication<App>>({ bodyParser: false })
  setupApp(app)
  await app.init()

  return app
}
