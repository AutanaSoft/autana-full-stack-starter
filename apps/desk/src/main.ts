import { Logger } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module.js'

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule)
  Logger.log('Desk started', 'Bootstrap')
  await app.close()
}

void bootstrap()
