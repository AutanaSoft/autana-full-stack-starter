import { AuthError } from '../api/auth-error'

const messages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'Invalid email or password.',
  USER_ALREADY_EXISTS: 'An account with this email already exists.',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'An account with this email already exists.',
  USERNAME_IS_ALREADY_TAKEN: 'This username is already taken.',
}

/** Message shown in a form when a sign-in or sign-up request fails. */
export function getAuthErrorMessage(error: Error): string {
  if (error instanceof AuthError) {
    if (error.code && Object.hasOwn(messages, error.code)) {
      return messages[error.code]
    }
    if (error.status === 429) {
      return 'Too many attempts. Try again later.'
    }
  }
  return 'Something went wrong. Try again.'
}
