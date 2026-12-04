import { authConfig } from './auth.config.js'

const secret = 'a'.repeat(32)

describe('authConfig', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('requires BETTER_AUTH_SECRET', () => {
    vi.stubEnv('BETTER_AUTH_SECRET', undefined)

    expect(() => authConfig()).toThrow()
  })

  it('rejects a BETTER_AUTH_SECRET shorter than 32 characters', () => {
    vi.stubEnv('BETTER_AUTH_SECRET', 'a'.repeat(31))

    expect(() => authConfig()).toThrow()
  })

  it('defaults BETTER_AUTH_URL to the development address of the API', () => {
    vi.stubEnv('BETTER_AUTH_SECRET', secret)
    vi.stubEnv('BETTER_AUTH_URL', undefined)

    expect(authConfig().BETTER_AUTH_URL).toBe('http://localhost:3000')
  })

  it('rejects a BETTER_AUTH_URL that is not a URL', () => {
    vi.stubEnv('BETTER_AUTH_SECRET', secret)
    vi.stubEnv('BETTER_AUTH_URL', 'not-a-url')

    expect(() => authConfig()).toThrow()
  })

  it.each(['ftp://app.example.test', 'https://app.example.test/auth', 'https://user@app.example.test'])(
    'rejects an APP_PUBLIC_ORIGIN that includes components other than an HTTP(S) origin',
    (origin) => {
      vi.stubEnv('BETTER_AUTH_SECRET', secret)
      vi.stubEnv('APP_PUBLIC_ORIGIN', origin)

      expect(() => authConfig()).toThrow('APP_PUBLIC_ORIGIN')
    }
  )
})
