import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // Test defaults take precedence over the developer’s .env.
    // DATABASE_URL may point to a separate PostgreSQL test database.
    env: {
      BETTER_AUTH_SECRET: 'e2e-secret-that-is-at-least-32-characters',
      DATABASE_URL: process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/autana_full',
      CORS_ORIGINS: 'http://allowed.test',
      APP_PUBLIC_ORIGIN: 'http://allowed.test',
      MAIL_TRANSPORT: 'smtp',
      MAIL_FROM: 'no-reply@example.test',
      SMTP_URL: 'smtp://localhost:1025',
      OPENAPI_ENABLED: 'true',
    },
  },
})
