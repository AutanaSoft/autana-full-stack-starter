import { randomBytes } from 'node:crypto'
import { Logger, type INestApplication } from '@nestjs/common'
import { getDrizzleToken } from '@nestjs/drizzle'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { InMemoryMailTransport } from '@nestjs/mail'
import { eq } from 'drizzle-orm'
import request from 'supertest'
import type { App } from 'supertest/types.js'
import { userEvents } from '../../../src/common/events/user.events.js'
import type { Database } from '../../../src/database/database.js'
import { users, verifications } from '../../../src/database/schema/auth.js'
import { createTestApp } from '../../support/create-test-app.js'

describe('Authentication email (e2e)', () => {
  const mailbox = new InMemoryMailTransport()
  const username = `mail_${randomBytes(6).toString('hex')}`
  const email = `${username}@example.test`
  const password = 'originalPassword123'
  const newPassword = 'newPassword123'
  let app: INestApplication<App>

  beforeAll(async () => {
    app = await createTestApp([], mailbox)
  })

  afterAll(async () => {
    if (app) {
      try {
        const db = app.get<Database>(getDrizzleToken())
        const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email))
        if (user) {
          await db.delete(verifications).where(eq(verifications.value, user.id))
          await db.delete(users).where(eq(users.id, user.id))
        }
      } finally {
        await app.close()
      }
    }
  })

  it('verifies an account and sends the recovery link and the reset confirmation', async () => {
    const server = app.getHttpServer()
    const registered = vi.fn()
    app.get(EventEmitter2).on(userEvents.registered, registered)

    const verificationPage = 'http://allowed.test/auth/verify-email'
    const registration = { username, name: 'Email Test', email, password }
    const signUp = await request(server).post('/v1/auth/sign-up/email').send(registration).expect(200)
    expect(registered).toHaveBeenCalledExactlyOnceWith({ userId: signUp.body.user.id })
    await vi.waitFor(() => expect(mailbox.mails).toHaveLength(1))

    await request(server)
      .post('/v1/auth/sign-up/email')
      .send({ ...registration, username: `${username}a` })
      .expect(422)
    expect(registered).toHaveBeenCalledTimes(1)

    const signUpLink = new URL(mailbox.mails[0]!.links[0]!)
    expect(signUpLink.origin + signUpLink.pathname).toBe(verificationPage)
    expect(signUpLink.searchParams.get('token')).toBeTruthy()

    await request(server).post('/v1/auth/send-verification-email').send({ email }).expect(200)
    await vi.waitFor(() => expect(mailbox.mails).toHaveLength(2))
    expect(registered).toHaveBeenCalledTimes(1)
    const verification = mailbox.mails[1]!
    expect(verification.subject).toBe('Verify your email address')
    const verificationUrl = new URL(verification.links[0]!)
    expect(verification.text).toContain(verificationUrl.href)
    expect(verificationUrl.origin + verificationUrl.pathname).toBe(verificationPage)
    const db = app.get<Database>(getDrizzleToken())
    const [unverified] = await db.select().from(users).where(eq(users.email, email))
    expect(unverified?.emailVerified).toBe(false)
    await request(server).get('/v1/auth/verify-email').query({ token: 'invalid' }).expect(401)
    const verify = await request(server)
      .get('/v1/auth/verify-email')
      .set('Origin', verificationUrl.origin)
      .query({ token: verificationUrl.searchParams.get('token') })
      .expect(200)
    expect(verify.body).toMatchObject({ status: true })
    const [verified] = await db.select().from(users).where(eq(users.email, email))
    expect(verified?.emailVerified).toBe(true)

    const redirectTo = 'http://allowed.test/reset-password'
    const recovery = await request(server)
      .post('/v1/auth/request-password-reset')
      .send({ email, redirectTo })
      .expect(200)
    await vi.waitFor(() => expect(mailbox.mails).toHaveLength(3))
    const resetMail = mailbox.mails[2]!
    expect(resetMail.subject).toBe('Reset your password')
    const resetUrl = new URL(resetMail.links[0]!)
    expect(resetMail.text).toContain(resetUrl.href)
    const redirect = await request(server)
      .get(resetUrl.pathname + resetUrl.search)
      .expect(302)
    const destination = new URL(redirect.headers.location)
    expect(destination.origin + destination.pathname).toBe(redirectTo)
    const token = destination.searchParams.get('token')

    await request(server).post('/v1/auth/reset-password').send({ token, newPassword }).expect(200)
    await vi.waitFor(() => expect(mailbox.mails).toHaveLength(4))
    expect(mailbox.mails[3]).toMatchObject({ subject: 'Your password was reset', links: [] })

    await request(server).post('/v1/auth/reset-password').send({ token, newPassword }).expect(400)
    await request(server).post('/v1/auth/sign-in/email').send({ email, password: newPassword }).expect(200)
    expect(mailbox.mails).toHaveLength(4)

    await request(server).post('/v1/auth/request-password-reset').send({ email, redirectTo }).expect(200)
    await vi.waitFor(() => expect(mailbox.mails).toHaveLength(5))
    const secondResetUrl = new URL(mailbox.mails[4]!.links[0]!)
    const secondRedirect = await request(server)
      .get(secondResetUrl.pathname + secondResetUrl.search)
      .expect(302)
    const secondToken = new URL(secondRedirect.headers.location).searchParams.get('token')

    const transport = vi.spyOn(mailbox, 'send').mockRejectedValue(new Error('test transport failure'))
    const logger = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {})
    try {
      const unknown = await request(server)
        .post('/v1/auth/request-password-reset')
        .send({ email: `unknown-${email}`, redirectTo })
        .expect(200)
      const known = await request(server)
        .post('/v1/auth/request-password-reset')
        .send({ email, redirectTo })
        .expect(200)
      expect(known.body).toEqual(unknown.body)
      expect(known.body).toEqual(recovery.body)
      await vi.waitFor(() =>
        expect(logger).toHaveBeenCalledWith({
          message: 'Transactional email failed',
          template: 'reset-password',
          transport: 'smtp',
          code: 'SEND_FAILED',
        })
      )
      await request(server)
        .post('/v1/auth/reset-password')
        .send({ token: secondToken, newPassword: password })
        .expect(200)
      await vi.waitFor(() =>
        expect(logger).toHaveBeenCalledWith({
          message: 'Transactional email failed',
          template: 'password-reset',
          transport: 'smtp',
          code: 'SEND_FAILED',
        })
      )
      await request(server).post('/v1/auth/sign-in/email').send({ email, password }).expect(200)
    } finally {
      transport.mockRestore()
      logger.mockRestore()
    }
  })
})
