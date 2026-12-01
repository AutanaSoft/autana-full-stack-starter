import { z } from 'zod'

/** Length limits that the API also hands to Better Auth, which enforces them on every route that sets a password. */
export const passwordLength = { min: 8, max: 64 }

export const passwordSchema = z
  .string()
  .min(passwordLength.min, `Use at least ${passwordLength.min} characters`)
  .max(passwordLength.max, `Use at most ${passwordLength.max} characters`)
