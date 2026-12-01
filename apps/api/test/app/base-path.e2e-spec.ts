import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import type { App } from 'supertest/types.js'
import { createTestApp } from '../support/create-test-app.js'

describe('Base path (e2e)', () => {
  let app: INestApplication<App>

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.close()
  })

  it('serves no route outside the base path', async () => {
    const server = app.getHttpServer()

    await request(server).get('/').expect(404)
    await request(server).get('/openapi.json').expect(404)
    await request(server).get('/docs').expect(404)
    await request(server).get('/api/auth/get-session').expect(404)
  })
})
