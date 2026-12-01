import { z } from 'zod'
import { emailSchema } from './email.js'

/**
 * Body of POST auth/sign-in/email. The password is only required: the length policy applies when it is set, so a
 * change of policy does not lock out accounts with an older password.
 */
export const signInRequestSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password'),
})

export type SignInRequest = z.infer<typeof signInRequestSchema>
