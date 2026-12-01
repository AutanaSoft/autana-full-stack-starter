import { z } from 'zod'
import { emailSchema } from './email.js'
import { nameSchema } from './name.js'
import { passwordSchema } from './password.js'
import { usernameSchema } from './username.js'

/** Body of POST auth/sign-up/email. */
export const signUpRequestSchema = z.object({
  username: usernameSchema,
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
})

export type SignUpRequest = z.infer<typeof signUpRequestSchema>
