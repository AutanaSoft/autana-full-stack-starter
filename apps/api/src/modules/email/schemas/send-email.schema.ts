import { z } from 'zod'

const emailRecipientSchema = z.object({ to: z.email() })
// Better Auth can generate links to localhost in development.
const emailWithLinkSchema = emailRecipientSchema.extend({ url: z.url({ protocol: /^https?$/ }) })

export const sendEmailSchema = z.discriminatedUnion('template', [
  emailWithLinkSchema.extend({ template: z.literal('verify-email') }),
  emailWithLinkSchema.extend({ template: z.literal('reset-password') }),
  emailRecipientSchema.extend({ template: z.literal('password-reset') }),
])

export type SendEmailParams = z.input<typeof sendEmailSchema>
