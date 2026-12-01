import { STATUS_CODES } from 'node:http'
import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common'
import {
  errorCodes,
  errorDetailSchema,
  errorResponseSchema,
  type ErrorResponse,
} from '@autana/schemas/common/error-response'
import type { Response } from 'express'
import { z } from 'zod'
import { getRequestId } from '../middleware/request-id.middleware.js'

const codeByStatus: Partial<Record<number, string>> = {
  [HttpStatus.BAD_REQUEST]: errorCodes.badRequest,
  [HttpStatus.UNAUTHORIZED]: errorCodes.unauthorized,
  [HttpStatus.FORBIDDEN]: errorCodes.forbidden,
  [HttpStatus.NOT_FOUND]: errorCodes.notFound,
  [HttpStatus.METHOD_NOT_ALLOWED]: errorCodes.methodNotAllowed,
  [HttpStatus.CONFLICT]: errorCodes.conflict,
  [HttpStatus.PAYLOAD_TOO_LARGE]: errorCodes.payloadTooLarge,
  [HttpStatus.UNSUPPORTED_MEDIA_TYPE]: errorCodes.unsupportedMediaType,
  [HttpStatus.TOO_MANY_REQUESTS]: errorCodes.rateLimited,
  [HttpStatus.INTERNAL_SERVER_ERROR]: errorCodes.internalError,
  [HttpStatus.SERVICE_UNAVAILABLE]: errorCodes.serviceUnavailable,
}

/** The fields an exception body may set: `new ConflictException({ code, message })`. */
const exceptionBodySchema = z.object({
  code: errorResponseSchema.shape.code.optional().catch(undefined),
  message: z
    .union([z.string(), z.array(z.string()).transform((messages) => messages.join('; '))])
    .optional()
    .catch(undefined),
  details: z.array(errorDetailSchema).optional().catch(undefined),
})

/**
 * Answers every error of the Nest routes with the shared error body. 5xx
 * errors get the generic status phrase, and the original error goes to the
 * log with the request id.
 */
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name)

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>()
    const body = this.toErrorResponse(exception, getRequestId(res))

    if (body.status >= 500) {
      this.logger.error(
        `${body.code} (request ${body.requestId})`,
        exception instanceof Error ? exception.stack : exception
      )
    }

    res.status(body.status).json(body)
  }

  private toErrorResponse(exception: unknown, requestId: string): ErrorResponse {
    if (!(exception instanceof HttpException)) {
      return this.serverError(HttpStatus.INTERNAL_SERVER_ERROR, requestId)
    }

    const status = exception.getStatus()
    if (status >= 500) {
      return this.serverError(status, requestId)
    }

    const response = exception.getResponse()
    const own = typeof response === 'object' ? exceptionBodySchema.parse(response) : {}

    return {
      status,
      code: own.code ?? codeByStatus[status] ?? errorCodes.badRequest,
      message: own.message ?? (typeof response === 'string' ? response : exception.message),
      requestId,
      ...(own.details && { details: own.details }),
    }
  }

  private serverError(status: number, requestId: string): ErrorResponse {
    return {
      status,
      code: codeByStatus[status] ?? errorCodes.internalError,
      message: STATUS_CODES[status] ?? 'Internal Server Error',
      requestId,
    }
  }
}
