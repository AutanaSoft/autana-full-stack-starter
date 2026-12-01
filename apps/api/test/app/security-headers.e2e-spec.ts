import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import type { App } from 'supertest/types.js'
import { createTestApp } from '../support/create-test-app.js'

describe('Security headers (e2e)', () => {
  let app: INestApplication<App>

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.close()
  })

  it('sends the default security headers', async () => {
    const response = await request(app.getHttpServer()).get('/v1/health')

    expect(response.headers['content-security-policy']).toContain("default-src 'self'")
    expect(response.headers['x-content-type-options']).toBe('nosniff')
    expect(response.headers['strict-transport-security']).toBeDefined()
  })

  it('does not reveal the server framework', async () => {
    const response = await request(app.getHttpServer()).get('/v1/health')

    expect(response.headers['x-powered-by']).toBeUndefined()
  })

  it('sends the headers on error responses too', async () => {
    const response = await request(app.getHttpServer()).get('/v1/missing').expect(404)

    expect(response.headers['x-content-type-options']).toBe('nosniff')
  })
})
