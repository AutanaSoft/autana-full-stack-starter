import { signUpRequestSchema } from '@autana/schemas/auth/sign-up-request'
import { z } from 'zod'

/** The sign-up request plus the password confirmation, which only the form checks: the API never receives it. */
export const signUpFormSchema = signUpRequestSchema
  .extend({ confirmPassword: z.string() })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })
