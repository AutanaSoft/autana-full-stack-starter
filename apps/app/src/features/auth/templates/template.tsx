import { CommandIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type AuthTemplateProps = {
  /** Shown beside the form on large screens. */
  aside: ReactNode
  children: ReactNode
}

/** Two columns: the brand and the form, and an aside that only large screens show. */
export function AuthTemplate({ aside, children }: AuthTemplateProps) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        {/* The same mark as the sidebar header of the dashboard. */}
        <div className="flex items-center gap-2 text-base font-semibold">
          <CommandIcon className="size-5" />
          Dashboard
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
      <div className="hidden p-4 lg:block">{aside}</div>
    </div>
  )
}
