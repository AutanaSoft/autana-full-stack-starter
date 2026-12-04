import { registerAs, type ConfigType } from '@nestjs/config'
import { z } from 'zod'

export const mailEnvSchema = z.object({
  MAIL_TRANSPORT: z.enum(['smtp', 'resend']).default('smtp'),
  MAIL_FROM: z.email(),
  SMTP_URL: z.url({ protocol: /^smtps?$/ }).optional(),
  RESEND_API_KEY: z.string().trim().min(1).optional(),
})

export function validateMailTransport(env: z.output<typeof mailEnvSchema>, ctx: z.RefinementCtx) {
  const required = env.MAIL_TRANSPORT === 'smtp' ? 'SMTP_URL' : 'RESEND_API_KEY'
  if (!env[required]) {
    ctx.addIssue({ code: 'custom', path: [required], message: `Required with MAIL_TRANSPORT=${env.MAIL_TRANSPORT}` })
  }
}

const mailConfigSchema = mailEnvSchema
  .superRefine(validateMailTransport)
  .transform((env) =>
    env.MAIL_TRANSPORT === 'smtp'
      ? { transport: env.MAIL_TRANSPORT, from: env.MAIL_FROM, url: env.SMTP_URL! }
      : { transport: env.MAIL_TRANSPORT, from: env.MAIL_FROM, apiKey: env.RESEND_API_KEY! }
  )

export const mailConfig = registerAs('mail', () => mailConfigSchema.parse(process.env))

export type MailConfig = ConfigType<typeof mailConfig>
