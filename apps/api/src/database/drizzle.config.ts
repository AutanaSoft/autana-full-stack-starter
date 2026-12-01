import { defineConfig } from 'drizzle-kit'
import { databaseConfig } from '../config/database.config.js'

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/database/schema',
  out: './src/database/migrations',
  dbCredentials: {
    url: databaseConfig().DATABASE_URL,
  },
})
