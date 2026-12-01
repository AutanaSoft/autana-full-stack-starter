import {
  type ArgumentsHost,
  ConflictException,
  HttpException,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common'
import { errorResponseSchema } from '@autana/schemas/common/error-response'
import { ApiExceptionFilter } from './api-exception.filter.js'

const requestId = '3f2c8a1e-5b7d-4c9a-8e2f-1a6b9c0d4e7f'

function catchException(exception: unknown) {
  const res = { locals: { requestId }, status: vi.fn().mockReturnThis(), json: vi.fn() }
  const host = { switchToHttp: () => ({ getResponse: () => res }) } as unknown as ArgumentsHost

  new ApiExceptionFilter().catch(exception, host)

  const body: unknown = res.json.mock.calls[0]?.[0]
  return { status: res.status.mock.calls[0]?.[0] as number, body: errorResponseSchema.parse(body) }
}

describe('ApiExceptionFilter', () => {
  let logError: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    logError = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('answers an HTTP exception with the default code of its status', () => {
    const { status, body } = catchException(new NotFoundException('Cannot GET /v1/missing'))

    expect(status).toBe(404)
    expect(body).toEqual({ status: 404, code: 'NOT_FOUND', message: 'Cannot GET /v1/missing', requestId })
  })

  it('keeps the code and message that the exception body sets', () => {
    const { body } = catchException(new ConflictException({ code: 'EMAIL_TAKEN', message: 'The email is taken' }))

    expect(body).toMatchObject({ status: 409, code: 'EMAIL_TAKEN', message: 'The email is taken' })
  })

  it('ignores a code that is not in UPPER_SNAKE_CASE', () => {
    const { body } = catchException(new ConflictException({ code: 'email-taken', message: 'The email is taken' }))

    expect(body.code).toBe('CONFLICT')
  })

  it('uses BAD_REQUEST for a 4xx status without a code of its own', () => {
    const { body } = catchException(new HttpException('Unprocessable', 422))

    expect(body).toMatchObject({ status: 422, code: 'BAD_REQUEST', message: 'Unprocessable' })
  })

  it('answers an unknown error with a generic 500 and logs it', () => {
    const { status, body } = catchException(new Error('password=secret'))

    expect(status).toBe(500)
    expect(body).toEqual({ status: 500, code: 'INTERNAL_ERROR', message: 'Internal Server Error', requestId })
    expect(logError).toHaveBeenCalledWith(
      expect.stringContaining(requestId),
      expect.stringContaining('password=secret')
    )
  })

  it('hides the body of a 5xx HTTP exception, such as a failed health check', () => {
    const { body } = catchException(new ServiceUnavailableException({ status: 'error', info: {}, error: {} }))

    expect(body).toEqual({ status: 503, code: 'SERVICE_UNAVAILABLE', message: 'Service Unavailable', requestId })
  })
})
