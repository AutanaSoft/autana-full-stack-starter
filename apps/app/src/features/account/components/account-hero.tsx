import { UserAvatar } from '@/components/user-avatar'
import { formatLongDate } from '../utils/format-date'

type AccountHeroProps = {
  user: { name: string; image?: string | null; email: string }
  /** Username as the user typed it. */
  username: string
  createdAt: Date
}

/** Highlighted block of the account page: who is signed in. */
export function AccountHero({ user, username, createdAt }: AccountHeroProps) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-linear-to-br from-primary/10 via-primary/5 to-card p-6 ring-1 ring-primary/20 md:p-8">
      {/* Soft light in the corner, in the accent color of the theme. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-primary opacity-15 blur-3xl"
      />
      <div className="relative flex flex-wrap items-center gap-5">
        <UserAvatar
          user={user}
          className="size-16 rounded-2xl shadow-lg"
          fallbackClassName="bg-primary text-xl font-semibold text-primary-foreground"
        />
        <div className="grid min-w-0 gap-1.5">
          <p className="text-xs font-semibold tracking-widest text-primary uppercase dark:text-primary-foreground/80">
            Your account
          </p>
          <h2 className="truncate text-3xl font-semibold tracking-tight md:text-4xl">{user.name}</h2>
          <p className="flex flex-col gap-x-2 gap-y-0.5 text-sm text-muted-foreground sm:flex-row sm:flex-wrap">
            <span className="font-medium text-foreground">@{username}</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="truncate">{user.email}</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span>
              Member since <time dateTime={createdAt.toISOString()}>{formatLongDate(createdAt)}</time>
            </span>
          </p>
        </div>
      </div>
    </section>
  )
}
