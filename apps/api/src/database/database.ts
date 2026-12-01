import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import type { relations } from './relations.js'

/**
 * Type of the Drizzle database injected with `@InjectDrizzle()`. The client
 * itself is created by DatabaseModule.
 */
export type Database = NodePgDatabase<typeof relations>
