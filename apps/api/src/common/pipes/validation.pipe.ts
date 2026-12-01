import { BadRequestException, StandardSchemaValidationPipe } from '@nestjs/common'
import { errorCodes, type ErrorDetail } from '@autana/schemas/common/error-response'

/**
 * Validates the parameters declared with a schema (`@Body({ schema })`) and
 * answers 400 VALIDATION_FAILED with one detail per invalid field.
 */
export function createValidationPipe() {
  return new StandardSchemaValidationPipe({
    exceptionFactory: (issues) =>
      new BadRequestException({
        code: errorCodes.validationFailed,
        message: 'The request is not valid',
        details: issues.map((issue): ErrorDetail => ({
          path: (issue.path ?? [])
            .map((segment) => String(typeof segment === 'object' ? segment.key : segment))
            .join('.'),
          message: issue.message,
        })),
      }),
  })
}
