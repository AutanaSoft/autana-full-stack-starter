import { appConfig } from './app.config.js'

describe('appConfig', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('applies the defaults when the variables are not set', () => {
    vi.stubEnv('NODE_ENV', undefined)
    vi.stubEnv('PORT', undefined)
    vi.stubEnv('API_BASE_PATH', undefined)

    expect(appConfig()).toEqual({ NODE_ENV: 'development', PORT: 3000, API_BASE_PATH: '/v1' })
  })

  it('parses PORT as a number', () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('PORT', '8080')

    expect(appConfig()).toMatchObject({ NODE_ENV: 'production', PORT: 8080 })
  })

  it.each(['/v2', '/api/v1', '/my-api'])('accepts API_BASE_PATH=%s', (basePath) => {
    vi.stubEnv('API_BASE_PATH', basePath)

    expect(appConfig().API_BASE_PATH).toBe(basePath)
  })

  it.each(['', '/', 'v1', '/v1/', '/V1', '/v 1', '//v1'])('rejects API_BASE_PATH=%s', (basePath) => {
    vi.stubEnv('API_BASE_PATH', basePath)

    expect(() => appConfig()).toThrow()
  })

  it.each(['abc', '0', '-1', '3.5'])('rejects PORT=%s', (port) => {
    vi.stubEnv('PORT', port)

    expect(() => appConfig()).toThrow()
  })

  it('rejects an unknown NODE_ENV', () => {
    vi.stubEnv('NODE_ENV', 'staging')

    expect(() => appConfig()).toThrow()
  })
})
