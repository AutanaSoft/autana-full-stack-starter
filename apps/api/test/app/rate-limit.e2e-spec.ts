import { Controller, Get, type INestApplication } from '@nestjs/common'
import { errorResponseSchema } from '@autana/schemas/common/error-response'
import { AllowAnonymous } from '@thallesp/nestjs-better-auth'
import request from 'supertest'
import type { App } from 'supertest/types.js'
import { createTestApp } from '../support/create-test-app.js'

// The template's routes skip the limit (/v1/health) or need a session, so the
// test brings a throttled anonymous route of its own.
@AllowAnonymous()
@Controller('test-rate-limit')
class TestRateLimitController {
  @Get()
  get() {
    return 'ok'
  }
}

describe('Rate limiting (e2e)', () => {
  let app: INestApplication<App>

  beforeAll(async () => {
    // A low limit keeps the test short. The config namespace is built when the
    // app is created, so the stub has to come first.
    vi.stubEnv('THROTTLE_LIMIT', '2')
    app = await createTestApp([TestRateLimitController])
  })

  afterAll(async () => {
    await app.close()
    vi.unstubAllEnvs()
  })

  it('answers 429 once a client exceeds THROTTLE_LIMIT', async () => {
    const server = app.getHttpServer()

    await request(server).get('/v1/test-rate-limit').expect(200).expect('X-RateLimit-Limit', '2')
    await request(server).get('/v1/test-rate-limit').expect(200).expect('X-RateLimit-Remaining', '0')
    const limited = await request(server).get('/v1/test-rate-limit').expect(429).expect('Retry-After', /^\d+$/)

    expect(errorResponseSchema.parse(limited.body).code).toBe('RATE_LIMITED')
  })
})
