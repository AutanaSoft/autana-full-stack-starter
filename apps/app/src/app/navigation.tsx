import { ActivityIcon, CircleUserRoundIcon, HomeIcon } from 'lucide-react'

import type { NavMainItem } from '@/components/nav-main'
import { accountPaths } from '@/features/account/paths'
import { healthPaths } from '@/features/health/paths'
import { homePaths } from '@/features/home/paths'

/** Main menu of the dashboard: one entry per feature, in display order. */
export const navigation: NavMainItem[] = [
  { title: 'Home', url: homePaths.root, icon: <HomeIcon /> },
  { title: 'System Status', url: healthPaths.systemStatus, icon: <ActivityIcon /> },
]

/** Menu opened from the user in the sidebar footer: features about the signed-in user. */
export const userNavigation: NavMainItem[] = [
  { title: 'Account', url: accountPaths.root, icon: <CircleUserRoundIcon /> },
]
