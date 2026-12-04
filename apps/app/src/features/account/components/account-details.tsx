import { Badge } from '@autana/ui/components/badge'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@autana/ui/components/card'
import { CalendarIcon, MailIcon } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

import { formatLongDate } from '../utils/format-date'

type AccountDetailsProps = ComponentProps<typeof Card> & {
  email: string
  emailVerified: boolean
  createdAt: Date
}

function DetailRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary dark:bg-primary/30 dark:text-primary-foreground [&_svg]:size-4">
        {icon}
      </div>
      <div className="grid min-w-0 gap-0.5">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="truncate text-sm font-medium">{children}</dd>
      </div>
    </div>
  )
}

/** Account data that the user can see but not change. */
export function AccountDetails({ email, emailVerified, createdAt, ...props }: AccountDetailsProps) {
  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle>Account details</CardTitle>
        <CardDescription>Information that identifies your account.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <dl className="grid gap-4">
          <DetailRow icon={<MailIcon />} label="Email">
            <div className="flex flex-wrap items-center gap-2">
              <span className="break-all whitespace-normal">{email}</span>
              <Badge variant={emailVerified ? 'secondary' : 'outline'}>
                {emailVerified ? 'Verified' : 'Unverified'}
              </Badge>
            </div>
          </DetailRow>
          <DetailRow icon={<CalendarIcon />} label="Member since">
            <time dateTime={createdAt.toISOString()}>{formatLongDate(createdAt)}</time>
          </DetailRow>
        </dl>
      </CardContent>
      <CardFooter className="py-3 text-xs text-muted-foreground">The email cannot be changed.</CardFooter>
    </Card>
  )
}
