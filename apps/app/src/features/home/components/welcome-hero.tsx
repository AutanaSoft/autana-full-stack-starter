import type { ReactNode } from 'react'

type WelcomeHeroProps = {
  /** Name of the signed-in user. */
  name: string
  /** Shown beside the greeting, such as the system status. */
  aside?: ReactNode
}

export function WelcomeHero({ name, aside }: WelcomeHeroProps) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-linear-to-br from-primary/10 via-primary/5 to-card p-6 ring-1 ring-primary/20 md:p-8">
      {/* Soft light in the corner, in the accent color of the theme. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-primary opacity-15 blur-3xl"
      />
      <div className="relative flex flex-wrap items-start justify-between gap-6">
        <div className="grid max-w-2xl gap-2">
          <p className="text-xs font-semibold tracking-widest text-primary uppercase dark:text-primary-foreground/80">
            Welcome back
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">Hello, {name}</h2>
          <p className="text-base text-pretty text-muted-foreground">
            This dashboard is the private area of the Autana full-stack starter: a base to build your product&apos;s
            features on, with authentication, a shared design system and a typed API client ready to use.
          </p>
        </div>
        {aside}
      </div>
    </section>
  )
}
