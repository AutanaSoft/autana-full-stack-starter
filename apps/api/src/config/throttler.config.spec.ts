import { throttlerConfig } from './throttler.config.js'

describe('throttlerConfig', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('allows 100 requests per minute by default', () => {
    vi.stubEnv('THROTTLE_TTL', undefined)
    vi.stubEnv('THROTTLE_LIMIT', undefined)

    expect(throttlerConfig().options).toEqual({ throttlers: [{ ttl: 60_000, limit: 100 }] })
  })

  it('parses THROTTLE_TTL and THROTTLE_LIMIT as numbers', () => {
    vi.stubEnv('THROTTLE_TTL', '1000')
    vi.stubEnv('THROTTLE_LIMIT', '5')

    expect(throttlerConfig().options).toEqual({ throttlers: [{ ttl: 1000, limit: 5 }] })
  })

  it.each(['THROTTLE_TTL', 'THROTTLE_LIMIT'])('rejects a non-positive %s', (name) => {
    vi.stubEnv(name, '0')

    expect(() => throttlerConfig()).toThrow()
  })
})
