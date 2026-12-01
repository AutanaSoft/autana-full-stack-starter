import { Controller, Get, type INestApplication, Logger, SerializeOptions } from '@nestjs/common'
import { errorResponseSchema } from '@autana/schemas/common/error-response'
import { AllowAnonymous } from '@thallesp/nestjs-better-auth'
import request from 'supertest'
import type { App } from 'supertest/types.js'
import { z } from 'zod'
import { createTestApp } from '../support/create-test-app.js'

const userSchema = z.object({ id: z.uuid(), name: z.string() })

const user = { id: '0199a6f2-7b3c-7d4e-8f5a-1b2c3d4e5f60', name: 'Ada', passwordHash: 'secret-hash' }

@AllowAnonymous()
@Controller('test-serialization')
class TestSerializationController {
  @Get('object')
  @SerializeOptions({ schema: userSchema })
  object() {
    return user
  }

  @Get('array')
  @SerializeOptions({ schema: userSchema })
  array() {
    return [user, { ...user, name: 'Grace' }]
  }

  @Get('invalid')
  @SerializeOptions({ schema: userSchema })
  invalid() {
    return { id: 'secret-value', name: 'Ada' }
  }

  @Get('without-schema')
  withoutSchema() {
    return user
  }
}

@AllowAnonymous()
@SerializeOptions({ schema: userSchema })
@Controller('test-serialization-class')
class TestClassSchemaController {
  @Get()
  get() {
    return user
  }
}

describe('Response serialization (e2e)', () => {
  let app: INestApplication<App>

  beforeAll(async () => {
    app = await createTestApp([TestSerializationController, TestClassSchemaController])
  })

  afterAll(async () => {
    await app.close()
  })

  it('leaves out the fields that the schema does not declare', async () => {
    const response = await request(app.getHttpServer()).get('/v1/test-serialization/object').expect(200)

    expect(response.body).toEqual({ id: user.id, name: 'Ada' })
  })

  it('serializes each item of an array with the schema', async () => {
    const response = await request(app.getHttpServer()).get('/v1/test-serialization/array').expect(200)

    expect(response.body).toEqual([
      { id: user.id, name: 'Ada' },
      { id: user.id, name: 'Grace' },
    ])
  })

  it('applies the schema declared on the controller class', async () => {
    const response = await request(app.getHttpServer()).get('/v1/test-serialization-class').expect(200)

    expect(response.body).toEqual({ id: user.id, name: 'Ada' })
  })

  it('answers a response that breaks its schema with a generic INTERNAL_ERROR', async () => {
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined)

    const response = await request(app.getHttpServer()).get('/v1/test-serialization/invalid').expect(500)

    expect(errorResponseSchema.parse(response.body)).toMatchObject({
      code: 'INTERNAL_ERROR',
      message: 'Internal Server Error',
    })
    expect(JSON.stringify(response.body)).not.toContain('secret')
    vi.restoreAllMocks()
  })

  it('sends the response unchanged when the route declares no schema', async () => {
    const response = await request(app.getHttpServer()).get('/v1/test-serialization/without-schema').expect(200)

    expect(response.body).toEqual(user)
  })
})
