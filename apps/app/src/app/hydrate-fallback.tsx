import { Skeleton } from '@autana/ui/components/skeleton'

// Shown while the chunks of the first route download.
export default function HydrateFallback() {
  return <Skeleton className="h-svh w-full rounded-none" />
}
