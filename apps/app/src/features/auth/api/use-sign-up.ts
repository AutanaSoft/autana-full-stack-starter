import type { SignUpRequest } from '@autana/schemas/auth/sign-up-request'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { authClient } from '@/lib/auth-client'
import { AuthError } from './auth-error'
import { sessionQueryOptions } from './session-query'

export function useSignUp() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (body: SignUpRequest) => {
      const { error } = await authClient.signUp.email(body)
      if (error) {
        throw new AuthError(error)
      }
    },
    // Better Auth signs the new user in (autoSignIn), so the session is reloaded as after a sign-in.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: sessionQueryOptions.queryKey }),
  })
}
