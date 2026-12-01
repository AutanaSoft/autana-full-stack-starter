import { Button } from '@autana/ui/components/button'
import { useEffect } from 'react'
import { useRouteError } from 'react-router'

// The detail is logged instead of shown: React Router only logs render errors, not those from loading a route chunk.
export default function ErrorBoundary() {
  const error = useRouteError()

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
      <title>Something went wrong</title>
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="text-muted-foreground">An unexpected error occurred. Reload the page to try again.</p>
      <Button onClick={() => window.location.reload()}>Reload page</Button>
    </div>
  )
}
