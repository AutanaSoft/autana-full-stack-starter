import { join } from 'node:path'
import { Module } from '@nestjs/common'
import { FileTemplateEngine, MailModule, ResendTransport, SmtpTransport } from '@nestjs/mail'
import { mailConfig, type MailConfig } from '../../config/mail.config.js'
import { UserEmailListener } from './user-email.listener.js'

@Module({
  imports: [
    MailModule.forRootAsync({
      isGlobal: false,
      inject: [mailConfig.KEY],
      useFactory: (config: MailConfig) => ({
        from: config.from,
        transport:
          config.transport === 'smtp'
            ? new SmtpTransport({ url: config.url })
            : new ResendTransport({ apiKey: config.apiKey }),
        templates: new FileTemplateEngine({
          dir: join(import.meta.dirname, 'templates'),
          layout: 'layout',
        }),
        retry: false,
      }),
    }),
  ],
  providers: [UserEmailListener],
})
export class EmailModule {}
