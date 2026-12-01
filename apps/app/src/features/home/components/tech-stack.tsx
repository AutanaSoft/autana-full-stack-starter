import { Badge } from '@autana/ui/components/badge'

// Without versions: they would need updating by hand on every upgrade. They are listed in the architecture docs (§4.2).
const groups = [
  {
    title: 'Dashboard',
    items: [
      'React',
      'Vite',
      'React Router',
      'TanStack Query',
      'Better Auth',
      'shadcn/ui',
      'Base UI',
      'Tailwind CSS',
      'Zod',
    ],
  },
  { title: 'API', items: ['NestJS', 'Drizzle ORM', 'PostgreSQL', 'Better Auth', 'Zod'] },
]

export function TechStack() {
  return (
    <section className="grid gap-4" aria-labelledby="tech-stack-heading">
      <h2 id="tech-stack-heading" className="text-sm font-semibold">
        Built with
      </h2>
      <div className="grid gap-3">
        {groups.map((group) => (
          <div key={group.title} className="flex flex-wrap items-center gap-2">
            <span className="w-24 shrink-0 text-xs font-medium tracking-widest text-muted-foreground uppercase">
              {group.title}
            </span>
            {group.items.map((item) => (
              <Badge key={item} variant="secondary" className="h-6 px-2.5">
                {item}
              </Badge>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
