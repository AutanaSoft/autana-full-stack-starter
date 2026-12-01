import { SidebarInset, SidebarProvider } from '@autana/ui/components/sidebar'
import { TooltipProvider } from '@autana/ui/components/tooltip'
import type { CSSProperties, ReactNode } from 'react'

import { SiteHeader } from '@/components/site-header'

type DashboardTemplateProps = {
  sidebar: ReactNode
  /** Title of the current page, shown in the header. */
  title?: string
  children: ReactNode
}

export function DashboardTemplate({ sidebar, title, children }: DashboardTemplateProps) {
  return (
    <TooltipProvider>
      <SidebarProvider
        style={
          {
            '--sidebar-width': 'calc(var(--spacing) * 72)',
            '--header-height': 'calc(var(--spacing) * 12)',
          } as CSSProperties
        }
      >
        {sidebar}
        <SidebarInset>
          <SiteHeader title={title} />
          {/* The content shares one maximum width, centered on wide screens, so every page starts at the same left
              edge. @container/main lets the content adapt to the width left by the sidebar, as in dashboard-01. */}
          <div className="flex flex-1 flex-col p-4 lg:p-6">
            <div className="@container/main mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4">{children}</div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
