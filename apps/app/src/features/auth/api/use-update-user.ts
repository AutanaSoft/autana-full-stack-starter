import type { UpdateUserRequest } from '@autana/schemas/auth/update-user-request'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { authClient } from '@/lib/auth-client'
import { AuthError } from './auth-error'
import { sessionQueryOptions } from './session-query'

/** Updates the account of the signed-in user. Its data lives in the session, so the session is reloaded. */
export function useUpdateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (body: UpdateUserRequest) => {
      const { error } = await authClient.updateUser(body)
      if (error) {
        throw new AuthError(error)
      }
    },
    // Returned so the mutation stays pending until the session shows the new values.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: sessionQueryOptions.queryKey }),
  })
}
