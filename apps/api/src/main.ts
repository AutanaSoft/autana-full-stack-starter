import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module.js'
import { setupApp } from './app.setup.js'
import { appConfig, type AppConfig } from './config/app.config.js'

async function bootstrap() {
  // Better Auth reads the raw body of its own routes; the auth module adds the
  // JSON and URL-encoded parsers back for every other route.
  const app = await NestFactory.create(AppModule, { bodyParser: false })
  setupApp(app)
  // SIGTERM closes the app: the database pool and the shutdown delay of /ready.
  app.enableShutdownHooks()

  const { PORT } = app.get<AppConfig>(appConfig.KEY)
  await app.listen(PORT)
}
await bootstrap()
