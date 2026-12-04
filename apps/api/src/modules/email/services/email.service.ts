import { Inject, Injectable, Logger } from '@nestjs/common'
import { MailError, Mailer } from '@nestjs/mail'
import { mailConfig, type MailConfig } from '../../../config/mail.config.js'
import { type SendEmailParams, sendEmailSchema } from '../schemas/send-email.schema.js'

const messages = {
  'verify-email': { subject: 'Verify your email address', label: 'Verify email' },
  'reset-password': { subject: 'Reset your password', label: 'Reset password' },
  'password-reset': { subject: 'Your password was reset', label: undefined },
} satisfies Record<SendEmailParams['template'], { subject: string; label?: string }>

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name)

  constructor(
    private readonly mailer: Mailer,
    @Inject(mailConfig.KEY) private readonly config: MailConfig
  ) {}

  async send(params: SendEmailParams) {
    const result = sendEmailSchema.safeParse(params)
    if (!result.success) {
      this.logger.error({ message: 'Invalid transactional email parameters', code: 'INVALID_EMAIL_PARAMS' })
      return
    }

    const { to, template } = result.data
    const { subject, label } = messages[template]
    const context = 'url' in result.data ? { url: result.data.url, label } : {}

    try {
      await this.mailer.send({ to, subject, template, context, signal: AbortSignal.timeout(15_000) })
    } catch (error) {
      const code = error instanceof MailError && typeof error.code === 'number' ? error.code : 'SEND_FAILED'
      this.logger.error({ message: 'Transactional email failed', template, transport: this.config.transport, code })
    }
  }
}
