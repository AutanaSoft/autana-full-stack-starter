import { CheckIcon } from 'lucide-react'

const highlights = ['Email and password sign-in', 'Components from shadcn/ui', 'Schemas shared with the API']

/** Highlighted block beside the auth forms: what the dashboard is and what it includes. */
export function AuthBrandPanel() {
  return (
    <section className="relative flex h-full flex-col justify-center overflow-hidden rounded-2xl bg-linear-to-br from-primary/10 via-primary/5 to-card p-10 ring-1 ring-primary/20 xl:p-14">
      {/* Soft light in the corner, in the accent color of the theme. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 size-96 rounded-full bg-primary opacity-15 blur-3xl"
      />
      <div className="relative grid max-w-md gap-6">
        <p className="text-xs font-semibold tracking-widest text-primary uppercase dark:text-primary-foreground/80">
          Autana full-stack starter
        </p>
        <div className="grid gap-3">
          <h2 className="text-3xl font-semibold tracking-tight text-balance xl:text-4xl">Your product starts here</h2>
          <p className="text-base text-pretty text-muted-foreground">
            A private dashboard with authentication, a shared design system and a typed API client.
          </p>
        </div>
        <ul className="grid gap-3">
          {highlights.map((highlight) => (
            <li key={highlight} className="flex items-center gap-3 text-sm">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary dark:bg-primary/30 dark:text-primary-foreground">
                <CheckIcon className="size-3.5" />
              </span>
              {highlight}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
