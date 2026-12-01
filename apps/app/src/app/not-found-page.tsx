import { Button } from '@autana/ui/components/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@autana/ui/components/empty'
import { ArrowLeftIcon, CompassIcon } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router'

import { homePaths } from '@/features/home/paths'

export default function NotFoundPage() {
  const navigate = useNavigate()
  // The first entry of the session has the 'default' key: going back from it would leave the app.
  const canGoBack = useLocation().key !== 'default'

  return (
    <Empty>
      <title>Page not found</title>
      <EmptyHeader className="max-w-md gap-3">
        <EmptyMedia variant="icon" className="size-12 rounded-xl">
          <CompassIcon className="size-6" />
        </EmptyMedia>
        <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">Error 404</p>
        <EmptyTitle className="text-2xl font-semibold sm:text-3xl">We can&apos;t find that page</EmptyTitle>
        <EmptyDescription className="text-base">
          The page you are looking for does not exist or has been moved. Check the address, or continue from the home
          page.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex-row justify-center gap-3">
        <Button nativeButton={false} render={<Link to={homePaths.root} />}>
          Go to home page
        </Button>
        {canGoBack && (
          <Button variant="outline" onClick={() => void navigate(-1)}>
            <ArrowLeftIcon />
            Go back
          </Button>
        )}
      </EmptyContent>
    </Empty>
  )
}
