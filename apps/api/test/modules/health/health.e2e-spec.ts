import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import type { App } from 'supertest/types.js'
import { createTestApp } from '../../support/create-test-app.js'

// /v1/ready is not tested here: its answer depends on whether PostgreSQL is
// running. DatabaseHealthIndicator has unit tests.
describe('Health (e2e)', () => {
  let app: INestApplication<App>

  beforeAll(async () => {
    // A limit of 1 shows that the route is not throttled.
    vi.stubEnv('THROTTLE_LIMIT', '1')
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.close()
    vi.unstubAllEnvs()
  })

  it('answers the liveness check without a session', () => {
    return request(app.getHttpServer()).get('/v1/health').expect(200).expect({ status: 'ok' })
  })

  it('documents the body of the liveness check', async () => {
    const response = await request(app.getHttpServer()).get('/v1/openapi.json').expect(200)

    expect(response.body.paths['/v1/health'].get.responses['200'].content['application/json'].schema).toMatchObject({
      type: 'object',
      properties: { status: { enum: ['ok'] } },
    })
  })

  it('documents the body of the readiness check and the common error body for its 503', async () => {
    const response = await request(app.getHttpServer()).get('/v1/openapi.json').expect(200)
    const { responses } = response.body.paths['/v1/ready'].get

    expect(responses['200'].content['application/json'].schema).toMatchObject({
      type: 'object',
      properties: { status: { enum: ['ok', 'degraded'] } },
    })
    expect(responses['503']).toBeUndefined()
    expect(responses.default.content['application/json'].schema).toEqual({
      $ref: '#/components/schemas/ErrorResponse',
    })
  })

  it('is not rate limited', async () => {
    const server = app.getHttpServer()

    await request(server).get('/v1/health').expect(200)
    await request(server).get('/v1/health').expect(200)
  })
})
