import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import type { App } from 'supertest/types.js'
import { createTestApp } from '../support/create-test-app.js'

describe('Compression (e2e)', () => {
  let app: INestApplication<App>

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.close()
  })

  // The template has no route with a body above the 1 kB threshold, so this
  // checks that the middleware handles the response: it adds
  // `Vary: Accept-Encoding` to every compressible response before applying
  // the threshold.
  it('negotiates the encoding of compressible responses', () => {
    return request(app.getHttpServer())
      .get('/v1/health')
      .set('Accept-Encoding', 'gzip')
      .expect(200)
      .expect('Vary', /Accept-Encoding/)
  })
})
