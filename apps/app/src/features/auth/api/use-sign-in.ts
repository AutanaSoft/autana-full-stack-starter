import type { SignInRequest } from '@autana/schemas/auth/sign-in-request'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { authClient } from '@/lib/auth-client'
import { AuthError } from './auth-error'
import { sessionQueryOptions } from './session-query'

export function useSignIn() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (body: SignInRequest) => {
      const { error } = await authClient.signIn.email(body)
      if (error) {
        throw new AuthError(error)
      }
    },
    // Returned so the mutation stays pending until the session is reloaded and the auth pages redirect.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: sessionQueryOptions.queryKey }),
  })
}
