import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import type { App } from 'supertest/types.js'
import { createTestApp } from '../support/create-test-app.js'

describe('CORS (e2e)', () => {
  let app: INestApplication<App>

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.close()
  })

  it('allows an origin from CORS_ORIGINS, with credentials', () => {
    return request(app.getHttpServer())
      .get('/v1/health')
      .set('Origin', 'http://allowed.test')
      .expect('Access-Control-Allow-Origin', 'http://allowed.test')
      .expect('Access-Control-Allow-Credentials', 'true')
  })

  it('answers the preflight of an allowed origin', () => {
    return request(app.getHttpServer())
      .options('/v1/health')
      .set('Origin', 'http://allowed.test')
      .set('Access-Control-Request-Method', 'POST')
      .expect(204)
      .expect('Access-Control-Allow-Origin', 'http://allowed.test')
  })

  it('does not allow an origin outside CORS_ORIGINS', async () => {
    const response = await request(app.getHttpServer()).get('/v1/health').set('Origin', 'https://other.test')

    expect(response.headers['access-control-allow-origin']).toBeUndefined()
  })
})
