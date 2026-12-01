import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // Fixed values so e2e tests don't depend on a developer's .env, which
    // ConfigModule never lets override variables already in the environment.
    env: {
      BETTER_AUTH_SECRET: 'e2e-secret-that-is-at-least-32-characters',
      DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/autana_full',
      CORS_ORIGINS: 'http://allowed.test',
      OPENAPI_ENABLED: 'true',
    },
  },
})
