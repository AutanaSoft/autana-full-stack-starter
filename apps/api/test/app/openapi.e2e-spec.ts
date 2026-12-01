import { Controller, Get, type INestApplication, SerializeOptions } from '@nestjs/common'
import { ApiOkResponse } from '@nestjs/swagger'
import { AllowAnonymous } from '@thallesp/nestjs-better-auth'
import request from 'supertest'
import type { App } from 'supertest/types.js'
import { z } from 'zod'
import { createTestApp } from '../support/create-test-app.js'

const itemSchema = z.object({ id: z.uuid(), name: z.string() })

@AllowAnonymous()
@Controller('test-openapi')
class TestOpenApiController {
  @Get('items')
  @SerializeOptions({ schema: itemSchema })
  @ApiOkResponse({ standardSchema: itemSchema, isArray: true })
  items() {
    return []
  }
}

describe('OpenAPI (e2e)', () => {
  describe('when enabled', () => {
    let app: INestApplication<App>

    beforeAll(async () => {
      app = await createTestApp([TestOpenApiController])
    })

    afterAll(async () => {
      await app.close()
    })

    it('serves the OpenAPI document as JSON', async () => {
      const response = await request(app.getHttpServer())
        .get('/v1/openapi.json')
        .expect(200)
        .expect('Content-Type', /application\/json/)

      expect(response.body.openapi).toMatch(/^3\./)
      expect(response.body.info.title).toBe('API')
    })

    it('documents the response schema declared on a route', async () => {
      const response = await request(app.getHttpServer()).get('/v1/openapi.json').expect(200)

      const schema =
        response.body.paths['/v1/test-openapi/items'].get.responses['200'].content['application/json'].schema
      expect(schema).toMatchObject({
        type: 'array',
        items: { type: 'object', properties: { id: { type: 'string' }, name: { type: 'string' } } },
      })
    })

    it('serves the reference page with a nonce-based script policy', async () => {
      const response = await request(app.getHttpServer())
        .get('/v1/docs')
        .expect(200)
        .expect('Content-Type', /text\/html/)

      const csp = response.headers['content-security-policy']
      const nonce = /'nonce-([^']+)'/.exec(csp)?.[1]

      expect(nonce).toBeDefined()
      expect(csp).toContain(`script-src 'self' 'nonce-${nonce}'`)
      expect(csp).not.toMatch(/script-src[^;]*'unsafe-inline'/)
      // Scalar previews HTML responses in a blob: iframe.
      expect(csp).toContain("frame-src 'self' blob:")
      expect(response.text).toContain(
        `<script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference" nonce="${nonce}">`
      )
      expect(response.text).toContain('/v1/openapi.json')
    })

    it('uses a different nonce on every request', async () => {
      const server = app.getHttpServer()
      const first = await request(server).get('/v1/docs')
      const second = await request(server).get('/v1/docs')

      expect(first.headers['content-security-policy']).not.toBe(second.headers['content-security-policy'])
    })
  })

  describe('when disabled', () => {
    let app: INestApplication<App>

    beforeAll(async () => {
      // The config namespace is built when the app is created, so the stub
      // has to come first.
      vi.stubEnv('OPENAPI_ENABLED', 'false')
      app = await createTestApp()
    })

    afterAll(async () => {
      await app.close()
      vi.unstubAllEnvs()
    })

    it.each(['/v1/openapi.json', '/v1/docs'])('does not serve %s', async (path) => {
      await request(app.getHttpServer()).get(path).expect(404)
    })
  })
})
