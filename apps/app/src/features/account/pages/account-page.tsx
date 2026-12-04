import { useSuspenseQuery } from '@tanstack/react-query'

import { sessionQueryOptions } from '@/features/auth/api/session-query'
import { useUpdateUser } from '@/features/auth/api/use-update-user'
import { getAuthErrorMessage } from '@/features/auth/utils/auth-error-message'
import { AccountDetails } from '../components/account-details'
import { AccountForm } from '../components/account-form'
import { AccountHero } from '../components/account-hero'

export default function AccountPage() {
  // The dashboard layout only renders its pages with a session, so the query is already resolved here.
  const { data: session } = useSuspenseQuery(sessionQueryOptions)
  const updateUser = useUpdateUser()

  if (!session) {
    return null
  }
  const { user } = session
  // displayUsername keeps the case the user typed; username is stored in lowercase.
  const username = user.displayUsername ?? user.username ?? ''

  return (
    <div className="flex w-full flex-col gap-8">
      <title>Account</title>
      <AccountHero user={user} username={username} createdAt={user.createdAt} />
      <div className="grid gap-4 lg:grid-cols-3">
        <AccountForm
          className="lg:col-span-2"
          values={{ username, name: user.name }}
          onSubmit={(values) => updateUser.mutate(values)}
          isPending={updateUser.isPending}
          isSaved={updateUser.isSuccess}
          error={updateUser.error ? getAuthErrorMessage(updateUser.error) : undefined}
        />
        <AccountDetails email={user.email} emailVerified={user.emailVerified} createdAt={user.createdAt} />
      </div>
    </div>
  )
}
