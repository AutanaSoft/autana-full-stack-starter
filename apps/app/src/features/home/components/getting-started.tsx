import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@autana/ui/components/card'

const steps = [
  { file: 'src/features/<feature>', text: 'Create the feature with its paths.ts, routes.tsx and pages/.' },
  { file: 'src/app/router.tsx', text: 'Mount its routes in the dashboard.' },
  { file: 'src/app/navigation.tsx', text: 'Add its entry to the menu.' },
]

// The shortcuts that the sidebar (sidebar.tsx) and the theme provider (theme-provider.tsx) already handle.
const shortcuts = [
  { action: 'Toggle sidebar', keys: ['Ctrl/Cmd', 'B'] },
  { action: 'Toggle theme', keys: ['D'] },
]

export function GettingStarted() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Add a feature</CardTitle>
          <CardDescription>
            Each feature lives in its own folder and the app shell mounts it. Step by step in{' '}
            <code className="font-mono text-xs">docs/guides/frontend/app-features.md</code>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="grid gap-3">
            {steps.map((step, index) => (
              <li key={step.file} className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary tabular-nums dark:bg-primary/30 dark:text-primary-foreground">
                  {index + 1}
                </span>
                <div className="grid gap-0.5">
                  <code className="font-mono text-xs font-medium">{step.file}</code>
                  <span className="text-sm text-muted-foreground">{step.text}</span>
                </div>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Shortcuts</CardTitle>
          <CardDescription>Available anywhere in the dashboard.</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-3">
            {shortcuts.map((shortcut) => (
              <div key={shortcut.action} className="flex items-center justify-between gap-4">
                <dt className="text-sm">{shortcut.action}</dt>
                <dd className="flex gap-1">
                  {shortcut.keys.map((key) => (
                    <kbd
                      key={key}
                      className="rounded-md border bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground"
                    >
                      {key}
                    </kbd>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  )
}
