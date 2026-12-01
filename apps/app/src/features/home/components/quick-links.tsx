import { Card } from '@autana/ui/components/card'
import { ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

export type QuickLink = {
  title: string
  description: string
  icon: ReactNode
  href: string
  /** Opens outside the app, in a new tab. */
  external?: boolean
  /** Condition the link depends on, shown under the description. */
  note?: string
}

const linkClassName =
  'group rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&_[data-slot=card]]:h-full'

function QuickLinkCard({ link }: { link: QuickLink }) {
  const Arrow = link.external ? ArrowUpRightIcon : ArrowRightIcon
  return (
    <Card className="gap-3 px-(--card-spacing) transition-shadow group-hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary dark:bg-primary/30 dark:text-primary-foreground [&_svg]:size-5">
          {link.icon}
        </div>
        <Arrow className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground motion-reduce:transition-none" />
      </div>
      <div className="grid gap-1">
        <p className="font-medium">{link.title}</p>
        <p className="text-sm text-muted-foreground">{link.description}</p>
        {link.note && <p className="text-xs text-muted-foreground/80">{link.note}</p>}
      </div>
    </Card>
  )
}

export function QuickLinks({ links }: { links: QuickLink[] }) {
  return (
    <section className="grid gap-4" aria-labelledby="quick-links-heading">
      <h2 id="quick-links-heading" className="text-sm font-semibold">
        Quick access
      </h2>
      <div className="grid gap-4 md:grid-cols-3">
        {links.map((link) =>
          link.external ? (
            <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className={linkClassName}>
              <QuickLinkCard link={link} />
            </a>
          ) : (
            <Link key={link.href} to={link.href} className={linkClassName}>
              <QuickLinkCard link={link} />
            </Link>
          )
        )}
      </div>
    </section>
  )
}
