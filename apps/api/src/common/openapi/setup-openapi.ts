import { randomBytes } from 'node:crypto'
import type { INestApplication } from '@nestjs/common'
import { errorResponseSchema } from '@autana/schemas/common/error-response'
import { DocumentBuilder, type OpenAPIObject, type SchemaObject, SwaggerModule } from '@nestjs/swagger'
import { apiReference } from '@scalar/nestjs-api-reference'
import type { Request, Response } from 'express'
import { z } from 'zod'
import type { OpenapiConfig } from '../../config/openapi.config.js'
import { referenceCsp } from './reference-csp.js'

/**
 * Serves the OpenAPI document as JSON and its Scalar reference page under
 * `basePath`. Both routes are registered on the HTTP server, outside Nest's
 * router, so the global prefix does not apply to them on its own.
 */
export function setupOpenApi(app: INestApplication, config: OpenapiConfig, basePath: string) {
  const documentPath = `${basePath}/${config.documentPath}`

  const document = new DocumentBuilder()
    .setTitle(config.title)
    .setVersion(config.version)
    // Session cookie set by Better Auth (default cookie prefix). Protected
    // controllers reference it with `@ApiCookieAuth()`.
    .addCookieAuth('better-auth.session_token')
    .build()

  SwaggerModule.setup(documentPath, app, () => withErrorResponse(SwaggerModule.createDocument(app, document)), {
    ui: false,
    raw: ['json'],
    jsonDocumentUrl: documentPath,
  })

  app.getHttpAdapter().get(`${basePath}/${config.referencePath}`, (req: Request, res: Response) => {
    const nonce = randomBytes(16).toString('base64')
    // Replaces the policy that useSecurityHeaders() set when the request began.
    res.setHeader('Content-Security-Policy', referenceCsp(nonce))
    // With a nonce, Scalar loads its single-file bundle and applies the nonce
    // to every script and style tag it renders.
    apiReference({ url: documentPath, nonce })(req, res)
  })
}

const httpMethods = ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace'] as const

/**
 * Declares the shared error body as the `ErrorResponse` schema and makes it
 * the default response of every operation, so the reference shows the error
 * contract of each route.
 */
function withErrorResponse(document: OpenAPIObject): OpenAPIObject {
  document.components = {
    ...document.components,
    schemas: {
      ...document.components?.schemas,
      ErrorResponse: z.toJSONSchema(errorResponseSchema, { target: 'openapi-3.0' }) as SchemaObject,
    },
  }

  for (const pathItem of Object.values(document.paths)) {
    for (const method of httpMethods) {
      const operation = pathItem[method]
      if (operation) {
        operation.responses.default ??= {
          description: 'Error',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
        }
      }
    }
  }

  return document
}
