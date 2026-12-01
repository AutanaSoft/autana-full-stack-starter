import type { INestApplication, Type } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import type { App } from 'supertest/types.js'
import { AppModule } from '../../src/app.module.js'
import { setupApp } from '../../src/app.setup.js'

/**
 * Creates the application as main.ts does, without listening on a port.
 * `controllers` adds routes that only a test needs, such as a protected route
 * to check the global auth guard.
 */
export async function createTestApp(controllers: Type[] = []): Promise<INestApplication<App>> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
    controllers,
  }).compile()

  // Same as main.ts: Better Auth needs the raw body of its routes.
  const app = moduleRef.createNestApplication<INestApplication<App>>({ bodyParser: false })
  setupApp(app)
  await app.init()

  return app
}
