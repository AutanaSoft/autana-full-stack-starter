import { z } from 'zod'

/** 254 characters is the longest address that SMTP can deliver (RFC 5321). */
export const emailSchema = z.email('Enter a valid email address').max(254, 'Use at most 254 characters')
