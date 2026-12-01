import { useSignIn } from '../api/use-sign-in'
import { SignInForm } from '../components/sign-in-form'
import { getAuthErrorMessage } from '../utils/auth-error-message'

export default function SignInPage() {
  const signIn = useSignIn()

  return (
    <>
      <title>Sign in</title>
      <SignInForm
        onSubmit={(values) => signIn.mutate(values)}
        isPending={signIn.isPending}
        error={signIn.error ? getAuthErrorMessage(signIn.error) : undefined}
      />
    </>
  )
}
