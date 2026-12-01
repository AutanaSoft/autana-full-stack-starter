import { envSchema } from './env.validation.js'

describe('envSchema', () => {
  it('only requires the variables without a default', () => {
    const result = envSchema.safeParse({})

    expect(result.success).toBe(false)
    expect(result.error?.issues.map((issue) => issue.path.join('.'))).toEqual(['BETTER_AUTH_SECRET', 'DATABASE_URL'])
  })

  it('validates the variables of every namespace', () => {
    const result = envSchema.safeParse({
      BETTER_AUTH_SECRET: 'a'.repeat(32),
      DATABASE_URL: 'postgresql://localhost/app',
    })

    expect(result.data).toEqual({
      NODE_ENV: 'development',
      PORT: 3000,
      API_BASE_PATH: '/v1',
      BETTER_AUTH_SECRET: 'a'.repeat(32),
      BETTER_AUTH_URL: 'http://localhost:3000',
      CORS_ORIGINS: ['http://localhost:4321', 'http://localhost:5173'],
      DATABASE_URL: 'postgresql://localhost/app',
      OPENAPI_ENABLED: true,
      THROTTLE_TTL: 60_000,
      THROTTLE_LIMIT: 100,
    })
  })
})
