import { openapiConfig } from './openapi.config.js'

describe('openapiConfig', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('is enabled by default', () => {
    vi.stubEnv('OPENAPI_ENABLED', undefined)

    expect(openapiConfig().OPENAPI_ENABLED).toBe(true)
  })

  it('parses OPENAPI_ENABLED=false as false', () => {
    vi.stubEnv('OPENAPI_ENABLED', 'false')

    expect(openapiConfig().OPENAPI_ENABLED).toBe(false)
  })

  it('rejects a value that is not a boolean', () => {
    vi.stubEnv('OPENAPI_ENABLED', 'yes-please')

    expect(() => openapiConfig()).toThrow()
  })
})
