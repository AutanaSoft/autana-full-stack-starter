import { z } from 'zod'
import { nameSchema } from './name.js'
import { usernameSchema } from './username.js'

/** Body of POST auth/update-user: the fields a signed-in user can change on their own account. */
export const updateUserRequestSchema = z.object({
  username: usernameSchema,
  name: nameSchema,
})

export type UpdateUserRequest = z.infer<typeof updateUserRequestSchema>
