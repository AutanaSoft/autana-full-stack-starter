export const userEvents = {
  registered: 'userRegistered',
  emailVerificationRequested: 'userEmailVerificationRequested',
  passwordResetRequested: 'userPasswordResetRequested',
  passwordReset: 'userPasswordReset',
} as const

export type UserRegistered = { userId: string }
export type UserPasswordReset = UserRegistered & { email: string }
export type UserEmailVerificationRequested = UserPasswordReset & { url: string }
export type UserPasswordResetRequested = UserPasswordReset & { url: string }
