import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module.js'

describe('AppModule', () => {
  it('starts and closes the standalone context', async () => {
    const app = await NestFactory.createApplicationContext(AppModule, { logger: false })
    expect(app.get(AppModule)).toBeInstanceOf(AppModule)
    await expect(app.close()).resolves.toBeUndefined()
  })
})
