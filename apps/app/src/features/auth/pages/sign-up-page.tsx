import { useSignUp } from '../api/use-sign-up'
import { SignUpForm } from '../components/sign-up-form'
import { getAuthErrorMessage } from '../utils/auth-error-message'

export default function SignUpPage() {
  const signUp = useSignUp()

  return (
    <>
      <title>Sign up</title>
      <SignUpForm
        onSubmit={(values) => signUp.mutate(values)}
        isPending={signUp.isPending}
        error={signUp.error ? getAuthErrorMessage(signUp.error) : undefined}
      />
    </>
  )
}
