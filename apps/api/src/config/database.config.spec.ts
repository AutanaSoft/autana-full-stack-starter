import { databaseConfig } from './database.config.js'

describe('databaseConfig', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it.each(['postgres://localhost/app', 'postgresql://user:pass@localhost:5432/app'])(
    'accepts DATABASE_URL=%s',
    (url) => {
      vi.stubEnv('DATABASE_URL', url)

      expect(databaseConfig().DATABASE_URL).toBe(url)
    }
  )

  it('requires DATABASE_URL', () => {
    vi.stubEnv('DATABASE_URL', undefined)

    expect(() => databaseConfig()).toThrow()
  })

  it.each(['http://localhost/app', 'not-a-url'])('rejects DATABASE_URL=%s', (url) => {
    vi.stubEnv('DATABASE_URL', url)

    expect(() => databaseConfig()).toThrow()
  })
})
