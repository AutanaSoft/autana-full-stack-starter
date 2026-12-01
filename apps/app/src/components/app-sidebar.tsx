import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@autana/ui/components/sidebar'
import { CommandIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Link } from 'react-router'

import { NavMain, type NavMainItem } from './nav-main'
import { NavUser, type NavUserProps } from './nav-user'

type AppSidebarProps = ComponentProps<typeof Sidebar> &
  NavUserProps & {
    /** Entries of the main menu, one per feature shown in the dashboard. */
    navigation: NavMainItem[]
  }

export function AppSidebar({ navigation, user, userNavigation, onSignOut, isSigningOut, ...props }: AppSidebarProps) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="data-[slot=sidebar-menu-button]:p-1.5!" render={<Link to="/" />}>
              <CommandIcon className="size-5!" />
              <span className="text-base font-semibold">Dashboard</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navigation} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} userNavigation={userNavigation} onSignOut={onSignOut} isSigningOut={isSigningOut} />
      </SidebarFooter>
    </Sidebar>
  )
}
