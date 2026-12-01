import { readinessResponseSchema } from '@autana/schemas/health/readiness-response'

// Lives in the API because it checks the shared schema against what Terminus returns.

describe('readinessResponseSchema', () => {
  it('accepts the result of a successful Terminus check', () => {
    const result = {
      status: 'ok',
      info: { database: { status: 'up' } },
      error: {},
      details: { database: { status: 'up' } },
    }

    expect(readinessResponseSchema.parse(result)).toEqual(result)
  })

  it('leaves out the data of each check except its status', () => {
    const result = { status: 'degraded', details: { database: { status: 'degraded', host: 'db.internal' } } }

    expect(readinessResponseSchema.parse(result)).toEqual({
      status: 'degraded',
      details: { database: { status: 'degraded' } },
    })
  })
})
