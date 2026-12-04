import { Injectable } from '@nestjs/common'
import { OnEvent } from '@nestjs/event-emitter'
import {
  userEvents,
  type UserEmailVerificationRequested,
  type UserPasswordReset,
  type UserPasswordResetRequested,
} from '../../../common/events/user.events.js'
import { EmailService } from '../services/email.service.js'

@Injectable()
export class UsersListener {
  constructor(private readonly emailService: EmailService) {}

  @OnEvent(userEvents.emailVerificationRequested, { async: true })
  async verifyEmail({ email, url }: UserEmailVerificationRequested) {
    await this.emailService.send({ to: email, template: 'verify-email', url })
  }

  @OnEvent(userEvents.passwordResetRequested, { async: true })
  async requestPasswordReset({ email, url }: UserPasswordResetRequested) {
    await this.emailService.send({ to: email, template: 'reset-password', url })
  }

  @OnEvent(userEvents.passwordReset, { async: true })
  async confirmPasswordReset({ email }: UserPasswordReset) {
    await this.emailService.send({ to: email, template: 'password-reset' })
  }
}
