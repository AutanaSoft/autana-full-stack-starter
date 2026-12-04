import { Alert, AlertDescription } from '@autana/ui/components/alert'
import { Button } from '@autana/ui/components/button'
import { Spinner } from '@autana/ui/components/spinner'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useSearchParams } from 'react-router'

import { accountPaths } from '@/features/account/paths'
import { authClient } from '@/lib/auth-client'
import { AuthError } from '../api/auth-error'
import { sessionQueryOptions } from '../api/session-query'
import { AuthBrandPanel } from '../components/auth-brand-panel'
import { authPaths } from '../paths'
import { AuthTemplate } from '../templates/template'
import { getAuthErrorMessage } from '../utils/auth-error-message'

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token')
  const queryClient = useQueryClient()
  const verification = useMutation({
    mutationFn: async (token: string) => {
      const { error } = await authClient.verifyEmail({ query: { token } })
      if (error) {
        throw new AuthError(error)
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: sessionQueryOptions.queryKey, refetchType: 'all' })
      await navigate(accountPaths.root, { replace: true })
    },
  })

  const error = verification.error
  const invalidLink = error instanceof AuthError && (error.code === 'INVALID_TOKEN' || error.code === 'TOKEN_EXPIRED')

  const errorMessage =
    !token || invalidLink ? 'This verification link is invalid or has expired.' : error && getAuthErrorMessage(error)

  return (
    <AuthTemplate aside={<AuthBrandPanel />}>
      <title>Verify your email address</title>
      <div className="flex flex-col gap-6">
        <div className="grid gap-1.5">
          <h1 className="text-2xl font-semibold tracking-tight">Verify your email address</h1>
          <p className="text-sm text-muted-foreground">Confirm this email address to finish setting up your account.</p>
        </div>
        {errorMessage && (
          <Alert variant="destructive">
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}
        {token && !invalidLink ? (
          <Button size="lg" disabled={verification.isPending} onClick={() => verification.mutate(token)}>
            {verification.isPending && <Spinner />}
            {verification.isPending ? 'Verifying…' : 'Verify email'}
          </Button>
        ) : (
          <Link className="text-sm font-medium text-primary underline underline-offset-4" to={authPaths.signIn}>
            Go to sign in
          </Link>
        )}
      </div>
    </AuthTemplate>
  )
}
