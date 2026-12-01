import { type ErrorResponse, errorResponseSchema } from '@autana/schemas/common/error-response'
import { isAxiosError } from 'axios'

/** An error answered by the API with the shared error body. Decide by `response.code`, not by the message. */
export class ApiError extends Error {
  readonly response: ErrorResponse

  constructor(response: ErrorResponse, options?: ErrorOptions) {
    super(response.message, options)
    this.name = 'ApiError'
    this.response = response
  }
}

/**
 * Turns a failed request into an `ApiError` when the API answered with the
 * shared error body. Any other failure, such as a network error or a body
 * from a proxy, keeps its original error.
 */
export function toApiError(error: unknown): unknown {
  if (isAxiosError(error)) {
    const body = errorResponseSchema.safeParse(error.response?.data)
    if (body.success) {
      return new ApiError(body.data, { cause: error })
    }
  }
  return error
}
