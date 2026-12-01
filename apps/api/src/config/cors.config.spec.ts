import { corsConfig } from './cors.config.js'

describe('corsConfig', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('allows the local frontends by default', () => {
    vi.stubEnv('CORS_ORIGINS', undefined)

    expect(corsConfig().CORS_ORIGINS).toEqual(['http://localhost:4321', 'http://localhost:5173'])
  })

  it('splits CORS_ORIGINS by commas and trims each origin', () => {
    vi.stubEnv('CORS_ORIGINS', 'https://a.example, https://b.example')

    expect(corsConfig().CORS_ORIGINS).toEqual(['https://a.example', 'https://b.example'])
  })

  it('builds the CORS options from the origin list, with credentials', () => {
    vi.stubEnv('CORS_ORIGINS', 'https://a.example')

    expect(corsConfig().options).toEqual({
      origin: ['https://a.example'],
      credentials: true,
      exposedHeaders: ['X-Request-Id'],
    })
  })

  it.each(['', 'not-a-url', 'https://a.example,'])('rejects CORS_ORIGINS=%j', (origins) => {
    vi.stubEnv('CORS_ORIGINS', origins)

    expect(() => corsConfig()).toThrow()
  })
})
