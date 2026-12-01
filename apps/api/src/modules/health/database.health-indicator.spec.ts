import { HealthIndicatorService } from '@nestjs/terminus'
import type { Database } from '../../database/database.js'
import { DatabaseHealthIndicator } from './database.health-indicator.js'

function createIndicator(execute: () => Promise<unknown>) {
  const db = { execute } as unknown as Database
  return new DatabaseHealthIndicator(new HealthIndicatorService(), db)
}

describe('DatabaseHealthIndicator', () => {
  it('is up when the database answers', async () => {
    const indicator = createIndicator(() => Promise.resolve({ rows: [] }))

    await expect(indicator.isHealthy('database')).resolves.toMatchObject({ database: { status: 'up' } })
  })

  it('is down with the error message when the query fails', async () => {
    const indicator = createIndicator(() => Promise.reject(new Error('connect ECONNREFUSED 127.0.0.1:5432')))

    await expect(indicator.isHealthy('database')).resolves.toMatchObject({
      database: { status: 'down', message: 'connect ECONNREFUSED 127.0.0.1:5432' },
    })
  })
})
