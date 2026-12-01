import { hashKey, useMutation, useQueryClient } from '@tanstack/react-query'

import { authClient } from '@/lib/auth-client'
import { AuthError } from './auth-error'
import { sessionQueryOptions } from './session-query'

export function useSignOut() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const { error } = await authClient.signOut()
      if (error) {
        throw new AuthError(error)
      }
    },
    onSuccess: () => {
      // A null session sends the private pages to sign-in. The other queries hold data of the signed-out user, so
      // they are dropped instead of being shown to the next one.
      queryClient.setQueryData(sessionQueryOptions.queryKey, null)
      const sessionHash = hashKey(sessionQueryOptions.queryKey)
      queryClient.removeQueries({ predicate: (query) => query.queryHash !== sessionHash })
    },
  })
}
