import { queryOptions } from '@tanstack/react-query'

import { authClient } from '@/lib/auth-client'
import { AuthError } from './auth-error'

/** The current session, or `null` without one. */
export const sessionQueryOptions = queryOptions({
  queryKey: ['auth', 'session'],
  queryFn: async () => {
    const { data, error } = await authClient.getSession()
    if (error) {
      throw new AuthError(error)
    }
    return data
  },
})
