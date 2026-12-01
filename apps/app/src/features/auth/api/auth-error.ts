/**
 * An error answered by Better Auth. Its routes do not use the shared error
 * body of the API but their own `{ code, message }`. Decide by `code`.
 */
export class AuthError extends Error {
  readonly status: number
  readonly code: string | undefined

  constructor(error: { status: number; statusText: string; message?: string; code?: string }) {
    super(error.message ?? error.statusText)
    this.name = 'AuthError'
    this.status = error.status
    this.code = error.code
  }
}
