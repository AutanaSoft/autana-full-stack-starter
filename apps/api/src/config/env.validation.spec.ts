import { envSchema } from './env.validation.js'

const requiredEnv = {
  BETTER_AUTH_SECRET: 'a'.repeat(32),
  DATABASE_URL: 'postgresql://localhost/app',
  MAIL_FROM: 'no-reply@example.test',
}

describe('envSchema', () => {
  it('only requires the variables without a default', () => {
    const result = envSchema.safeParse({})

    expect(result.success).toBe(false)
    expect(result.error?.issues.map((issue) => issue.path.join('.'))).toEqual([
      'BETTER_AUTH_SECRET',
      'DATABASE_URL',
      'MAIL_FROM',
    ])
  })

  it('validates the variables of every namespace', () => {
    const result = envSchema.safeParse({
      ...requiredEnv,
      SMTP_URL: 'smtp://localhost:1025',
    })

    expect(result.data).toEqual({
      NODE_ENV: 'development',
      PORT: 3000,
      API_BASE_PATH: '/v1',
      BETTER_AUTH_SECRET: 'a'.repeat(32),
      BETTER_AUTH_URL: 'http://localhost:3000',
      APP_PUBLIC_ORIGIN: 'http://localhost:5173',
      CORS_ORIGINS: ['http://localhost:4321', 'http://localhost:5173'],
      DATABASE_URL: 'postgresql://localhost/app',
      MAIL_FROM: requiredEnv.MAIL_FROM,
      MAIL_TRANSPORT: 'smtp',
      SMTP_URL: 'smtp://localhost:1025',
      OPENAPI_ENABLED: true,
      THROTTLE_TTL: 60_000,
      THROTTLE_LIMIT: 100,
    })
  })

  it.each([
    [{}, 'SMTP_URL'],
    [{ MAIL_TRANSPORT: 'smtp', SMTP_URL: 'https://example.test' }, 'SMTP_URL'],
    [{ MAIL_TRANSPORT: 'resend' }, 'RESEND_API_KEY'],
    [{ MAIL_TRANSPORT: 'unsupported' }, 'MAIL_TRANSPORT'],
  ])('identifies the invalid mail setting for %o', (env, key) => {
    const result = envSchema.safeParse({ ...requiredEnv, ...env })
    expect(result.error?.issues.map((issue) => issue.path.join('.'))).toEqual([key])
  })

  it('accepts Resend without an SMTP URL', () => {
    expect(envSchema.safeParse({ ...requiredEnv, MAIL_TRANSPORT: 'resend', RESEND_API_KEY: 'test-key' }).success).toBe(
      true
    )
  })
})
