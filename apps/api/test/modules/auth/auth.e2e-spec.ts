import { Body, Controller, Get, type INestApplication, Post } from '@nestjs/common'
import { AllowAnonymous } from '@thallesp/nestjs-better-auth'
import request from 'supertest'
import type { App } from 'supertest/types.js'
import { createTestApp } from '../../support/create-test-app.js'

@Controller('test-auth')
class TestAuthController {
  @Get('protected')
  getProtected() {
    return 'protected'
  }

  @AllowAnonymous()
  @Get('anonymous')
  getAnonymous() {
    return 'anonymous'
  }

  @AllowAnonymous()
  @Post('echo')
  echo(@Body() body: unknown) {
    return body
  }
}

// None of these requests reaches the database: without a session cookie,
// Better Auth and the guard answer without looking up a session.
describe('Auth (e2e)', () => {
  let app: INestApplication<App>

  beforeAll(async () => {
    app = await createTestApp([TestAuthController])
  })

  afterAll(async () => {
    await app.close()
  })

  it('requires a session on every route by default', () => {
    return request(app.getHttpServer()).get('/v1/test-auth/protected').expect(401)
  })

  it('lets requests without a session through @AllowAnonymous() routes', () => {
    return request(app.getHttpServer()).get('/v1/test-auth/anonymous').expect(200).expect('anonymous')
  })

  it('parses JSON bodies of routes outside /v1/auth', () => {
    return request(app.getHttpServer()).post('/v1/test-auth/echo').send({ ok: true }).expect(201).expect({ ok: true })
  })

  it('serves Better Auth on /v1/auth: get-session answers null without a session cookie', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/auth/get-session')
      .expect(200)
      .expect('Content-Type', /json/)

    expect(response.body).toBeNull()
  })

  it('answers 404 on the routes listed in disabledPaths', async () => {
    const server = app.getHttpServer()

    await request(server).post('/v1/auth/sign-in/social').send({}).expect(404)
    await request(server).post('/v1/auth/request-password-reset').send({}).expect(404)
  })

  it('serves the reference of Better Auth with a nonce-based script policy', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/auth/reference')
      .expect(200)
      .expect('Content-Type', /text\/html/)

    const csp = response.headers['content-security-policy']
    const nonce = /'nonce-([^']+)'/.exec(csp)?.[1]

    expect(nonce).toBeDefined()
    expect(csp).toContain(`script-src 'self' 'nonce-${nonce}'`)
    expect(csp).not.toMatch(/script-src[^;]*'unsafe-inline'/)
    expect(response.text).toContain(
      `<script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference" nonce="${nonce}">`
    )
  })

  it('leaves the disabled routes out of the reference', async () => {
    const response = await request(app.getHttpServer()).get('/v1/auth/open-api/generate-schema').expect(200)
    const { paths } = response.body

    expect(paths['/sign-in/username']).toBeDefined()
    expect(paths['/admin/list-users']).toBeDefined()
    expect(paths['/sign-in/social']).toBeUndefined()
    expect(paths['/callback/{id}']).toBeUndefined()
  })

  it('keeps the Better Auth routes out of the document at /v1/docs', async () => {
    const response = await request(app.getHttpServer()).get('/v1/openapi.json').expect(200)

    expect(Object.keys(response.body.paths).some((path) => path.startsWith('/v1/auth'))).toBe(false)
  })

  describe('POST /v1/auth/sign-up/email', () => {
    const validBody = { username: 'jane_doe', name: 'Jane Doe', email: 'jane@example.com', password: 'password123' }

    // Valid bodies are not sent: they would reach the database.
    it.each([
      ['without a username', { ...validBody, username: undefined }],
      ['with a username of 1 character', { ...validBody, username: 'j' }],
      ['with a username of 21 characters', { ...validBody, username: 'j'.repeat(21) }],
      ['with a username with other symbols', { ...validBody, username: 'jane@doe' }],
      ['with an empty name', { ...validBody, name: '' }],
      ['with a name of 101 characters', { ...validBody, name: 'A'.repeat(101) }],
      ['with digits in the name', { ...validBody, name: 'Jane Doe 2' }],
      ['with an email of 255 characters', { ...validBody, email: `${'j'.repeat(243)}@example.com` }],
      ['with a password of 7 characters', { ...validBody, password: 'pass123' }],
      ['with a password of 65 characters', { ...validBody, password: 'p'.repeat(65) }],
    ])('rejects a body %s with 400 VALIDATION_FAILED', async (_, body) => {
      const response = await request(app.getHttpServer()).post('/v1/auth/sign-up/email').send(body).expect(400)

      expect(response.body).toMatchObject({ code: 'VALIDATION_FAILED' })
    })
  })

  describe('POST /v1/auth/update-user', () => {
    const validBody = { username: 'jane_doe', name: 'Jane Doe' }

    // The body is checked before the session, so these requests need neither a session nor the database.
    it.each([
      ['without a username', { ...validBody, username: undefined }],
      ['without a name', { ...validBody, name: undefined }],
      ['with a username of 1 character', { ...validBody, username: 'j' }],
      ['with a username with other symbols', { ...validBody, username: 'jane@doe' }],
      ['with an empty name', { ...validBody, name: '' }],
      ['with digits in the name', { ...validBody, name: 'Jane Doe 2' }],
    ])('rejects a body %s with 400 VALIDATION_FAILED', async (_, body) => {
      const response = await request(app.getHttpServer()).post('/v1/auth/update-user').send(body).expect(400)

      expect(response.body).toMatchObject({ code: 'VALIDATION_FAILED' })
    })

    it('answers 401 to a valid body without a session', async () => {
      await request(app.getHttpServer()).post('/v1/auth/update-user').send(validBody).expect(401)
    })
  })

  describe('when OPENAPI_ENABLED is false', () => {
    let disabledApp: INestApplication<App>

    beforeAll(async () => {
      // The config namespaces are built when the app is created.
      vi.stubEnv('OPENAPI_ENABLED', 'false')
      disabledApp = await createTestApp()
    })

    afterAll(async () => {
      await disabledApp.close()
      vi.unstubAllEnvs()
    })

    it('answers 404 on the reference of Better Auth and its schema', async () => {
      const server = disabledApp.getHttpServer()

      await request(server).get('/v1/auth/reference').expect(404)
      await request(server).get('/v1/auth/open-api/generate-schema').expect(404)
    })
  })
})
