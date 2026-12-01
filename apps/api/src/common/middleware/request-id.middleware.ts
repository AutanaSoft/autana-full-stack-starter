import { randomUUID } from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'

export const REQUEST_ID_HEADER = 'X-Request-Id'

/**
 * Gives every request a new id, sent back in the `X-Request-Id` header and
 * kept in `res.locals` for the error body. It is always generated, never
 * taken from the request, so each id is unique and a client cannot write
 * arbitrary values into the logs.
 */
export function requestIdMiddleware(_req: Request, res: Response, next: NextFunction) {
  const requestId = randomUUID()
  res.locals.requestId = requestId
  res.setHeader(REQUEST_ID_HEADER, requestId)
  next()
}

/** The id that `requestIdMiddleware` gave to the request of this response. */
export function getRequestId(res: Response): string {
  return res.locals.requestId as string
}
