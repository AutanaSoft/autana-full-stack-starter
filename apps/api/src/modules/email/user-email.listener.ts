import { Inject, Injectable, Logger } from '@nestjs/common'
import { OnEvent } from '@nestjs/event-emitter'
import { MailError, Mailer } from '@nestjs/mail'
import {
  userEvents,
  type UserEmailVerificationRequested,
  type UserPasswordReset,
  type UserPasswordResetRequested,
} from '../../common/events/user.events.js'
import { mailConfig, type MailConfig } from '../../config/mail.config.js'

@Injectable()
export class UserEmailListener {
  private readonly logger = new Logger(UserEmailListener.name)

  constructor(
    private readonly mailer: Mailer,
    @Inject(mailConfig.KEY) private readonly config: MailConfig
  ) {}

  @OnEvent(userEvents.emailVerificationRequested, { async: true })
  async verifyEmail({ email, url }: UserEmailVerificationRequested) {
    await this.send(email, 'verify-email', 'Verify your email address', { url, label: 'Verify email' })
  }

  @OnEvent(userEvents.passwordResetRequested, { async: true })
  async requestPasswordReset({ email, url }: UserPasswordResetRequested) {
    await this.send(email, 'reset-password', 'Reset your password', { url, label: 'Reset password' })
  }

  @OnEvent(userEvents.passwordReset, { async: true })
  async confirmPasswordReset({ email }: UserPasswordReset) {
    await this.send(email, 'password-reset', 'Your password was reset')
  }

  private async send(to: string, template: string, subject: string, context: Record<string, string> = {}) {
    try {
      await this.mailer.send({ to, subject, template, context, signal: AbortSignal.timeout(15_000) })
    } catch (error) {
      const code = error instanceof MailError && typeof error.code === 'number' ? error.code : 'SEND_FAILED'
      this.logger.error({ message: 'Transactional email failed', template, transport: this.config.transport, code })
    }
  }
}
