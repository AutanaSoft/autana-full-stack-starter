import { z } from 'zod'

/** Length limits that the API also hands to the Better Auth username plugin. */
export const usernameLength = { min: 2, max: 20 }

export const usernameSchema = z
  .string()
  .min(usernameLength.min, `Use at least ${usernameLength.min} characters`)
  .max(usernameLength.max, `Use at most ${usernameLength.max} characters`)
  .regex(/^[a-zA-Z0-9._-]+$/, 'Use only letters, numbers, ".", "_" and "-"')
