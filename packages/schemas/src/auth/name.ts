import { z } from 'zod'

/**
 * Letters of any language, joined by single spaces, apostrophes or hyphens
 * (`María José`, `O'Brien`, `Ana-Lucía`). No digits, and no separator at the
 * start, at the end or twice in a row.
 */
export const nameSchema = z
  .string()
  .min(1, 'Enter your name')
  .max(100, 'Use at most 100 characters')
  .regex(/^\p{L}[\p{L}\p{M}]*(?:[ '-]\p{L}[\p{L}\p{M}]*)*$/u, 'Use only letters, single spaces, "\'" and "-"')
