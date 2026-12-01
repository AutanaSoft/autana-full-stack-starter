import { Body, Controller, Get, type INestApplication, Logger, Param, Post, Query } from '@nestjs/common'
import { errorResponseSchema } from '@autana/schemas/common/error-response'
import { AllowAnonymous } from '@thallesp/nestjs-better-auth'
import request from 'supertest'
import type { App } from 'supertest/types.js'
import { z } from 'zod'
import { createTestApp } from '../support/create-test-app.js'

const bodySchema = z.object({ email: z.email(), profile: z.object({ age: z.number() }) })
const querySchema = z.object({ page: z.coerce.number().int().positive(), archived: z.stringbool() })

@AllowAnonymous()
@Controller('test-errors')
class TestErrorsController {
  @Post('validated')
  validated(@Body({ schema: bodySchema }) body: z.infer<typeof bodySchema>) {
    return body
  }

  @Get('items/:id')
  item(@Param('id', { schema: z.uuid() }) id: string) {
    return { id }
  }

  @Get('items')
  items(@Query({ schema: querySchema }) query: z.infer<typeof querySchema>) {
    return query
  }

  @Get('crash')
  crash(): never {
    throw new Error('password=secret')
  }
}

@Controller('test-errors-protected')
class TestProtectedController {
  @Get()
  get() {
    return 'protected'
  }
}

/** Checks the body against the shared schema and that it carries the id of the response header. */
function expectErrorResponse(response: request.Response) {
  const body = errorResponseSchema.parse(response.body)
  expect(body.status).toBe(response.status)
  expect(body.requestId).toBe(response.headers['x-request-id'])
  return body
}

describe('Error responses (e2e)', () => {
  let app: INestApplication<App>

  beforeAll(async () => {
    app = await createTestApp([TestErrorsController, TestProtectedController])
  })

  afterAll(async () => {
    await app.close()
  })

  it('answers an unknown route with NOT_FOUND', async () => {
    const response = await request(app.getHttpServer()).get('/v1/missing').expect(404)

    expect(expectErrorResponse(response).code).toBe('NOT_FOUND')
  })

  it('answers a request without a session with UNAUTHORIZED', async () => {
    const response = await request(app.getHttpServer()).get('/v1/test-errors-protected').expect(401)

    expect(expectErrorResponse(response).code).toBe('UNAUTHORIZED')
  })

  it('answers a CSRF rejection with FORBIDDEN', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/test-errors/validated')
      .set('Origin', 'https://other.test')
      .set('Sec-Fetch-Site', 'cross-site')
      .expect(403)

    expect(expectErrorResponse(response).code).toBe('FORBIDDEN')
  })

  it('answers malformed JSON with BAD_REQUEST', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/test-errors/validated')
      .set('Content-Type', 'application/json')
      .send('{bad')
      .expect(400)

    expect(expectErrorResponse(response).code).toBe('BAD_REQUEST')
  })

  it('answers an invalid body with VALIDATION_FAILED and one detail per field', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/test-errors/validated')
      .send({ email: 'not-an-email', profile: { age: 'ten' } })
      .expect(400)

    const body = expectErrorResponse(response)
    expect(body.code).toBe('VALIDATION_FAILED')
    expect(body.details?.map((detail) => detail.path)).toEqual(['email', 'profile.age'])
  })

  it('answers an invalid path parameter with VALIDATION_FAILED', async () => {
    const response = await request(app.getHttpServer()).get('/v1/test-errors/items/not-a-uuid').expect(400)

    expect(expectErrorResponse(response).code).toBe('VALIDATION_FAILED')
  })

  it('hands the handler the query converted by its schema', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/test-errors/items')
      .query({ page: '2', archived: 'false' })
      .expect(200)

    expect(response.body).toEqual({ page: 2, archived: false })
  })

  it('answers an invalid query with VALIDATION_FAILED and the path of each field', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/test-errors/items')
      .query({ page: 'one', archived: 'maybe' })
      .expect(400)

    const body = expectErrorResponse(response)
    expect(body.code).toBe('VALIDATION_FAILED')
    expect(body.details?.map((detail) => detail.path)).toEqual(['page', 'archived'])
  })

  it('answers an unexpected error with a generic INTERNAL_ERROR', async () => {
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined)

    const response = await request(app.getHttpServer()).get('/v1/test-errors/crash').expect(500)

    expect(expectErrorResponse(response)).toMatchObject({ code: 'INTERNAL_ERROR', message: 'Internal Server Error' })
    expect(JSON.stringify(response.body)).not.toContain('secret')
    vi.restoreAllMocks()
  })
})

describe('Request id (e2e)', () => {
  let app: INestApplication<App>

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.close()
  })

  it('gives each request a new id', async () => {
    const server = app.getHttpServer()
    const first = await request(server).get('/v1/health')
    const second = await request(server).get('/v1/health')

    expect(z.uuid().parse(first.headers['x-request-id'])).not.toBe(second.headers['x-request-id'])
  })

  it('ignores an id sent by the client', async () => {
    const response = await request(app.getHttpServer()).get('/v1/health').set('X-Request-Id', 'client-chosen-id')

    expect(response.headers['x-request-id']).not.toBe('client-chosen-id')
  })

  it('sends the id on the routes of Better Auth and on preflights', async () => {
    const server = app.getHttpServer()
    const auth = await request(server).get('/v1/auth/get-session')
    const preflight = await request(server)
      .options('/v1/health')
      .set('Origin', 'http://allowed.test')
      .set('Access-Control-Request-Method', 'POST')

    expect(auth.headers['x-request-id']).toBeDefined()
    expect(preflight.headers['x-request-id']).toBeDefined()
  })

  it('lets the allowed origins read the header', () => {
    return request(app.getHttpServer())
      .get('/v1/health')
      .set('Origin', 'http://allowed.test')
      .expect('Access-Control-Expose-Headers', /X-Request-Id/)
  })
})
