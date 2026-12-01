import { defineRelations } from 'drizzle-orm'
import * as authSchema from './schema/auth.js'

/**
 * Relations of every table, for Drizzle's relational queries (`db.query`).
 * Drizzle 1.0 declares them in one place for the whole schema instead of
 * next to each table.
 */
export const relations = defineRelations(authSchema, (r) => ({
  users: {
    sessions: r.many.sessions({ from: r.users.id, to: r.sessions.userId }),
    accounts: r.many.accounts({ from: r.users.id, to: r.accounts.userId }),
  },
  sessions: {
    user: r.one.users({ from: r.sessions.userId, to: r.users.id, optional: false }),
  },
  accounts: {
    user: r.one.users({ from: r.accounts.userId, to: r.users.id, optional: false }),
  },
}))
