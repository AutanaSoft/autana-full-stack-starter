import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import type { App } from 'supertest/types.js'
import { createTestApp } from '../support/create-test-app.js'

// The protection runs before routing, so a POST to a route that does not exist
// answers 403 when it is rejected and 404 when it gets through.
describe('CSRF (e2e)', () => {
  let app: INestApplication<App>

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.close()
  })

  it('allows a state-changing request from an origin in CORS_ORIGINS', () => {
    return request(app.getHttpServer())
      .post('/v1')
      .set('Origin', 'http://allowed.test')
      .set('Sec-Fetch-Site', 'cross-site')
      .expect(404)
  })

  it('rejects a cross-site request from another origin', () => {
    return request(app.getHttpServer())
      .post('/v1')
      .set('Origin', 'https://other.test')
      .set('Sec-Fetch-Site', 'cross-site')
      .expect(403)
  })

  it('rejects a request whose Origin does not match Host when Sec-Fetch-Site is missing', () => {
    return request(app.getHttpServer()).post('/v1').set('Origin', 'https://other.test').expect(403)
  })

  it('allows requests without Origin or Sec-Fetch-Site, as from a non-browser client', () => {
    return request(app.getHttpServer()).post('/v1').expect(404)
  })

  it('never checks safe methods', () => {
    return request(app.getHttpServer())
      .get('/v1/health')
      .set('Origin', 'https://other.test')
      .set('Sec-Fetch-Site', 'cross-site')
      .expect(200)
  })
})
