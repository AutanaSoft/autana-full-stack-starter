import { Avatar, AvatarFallback, AvatarImage } from '@autana/ui/components/avatar'
import { cn } from '@autana/ui/lib/utils'

type UserAvatarProps = {
  user: { name: string; image?: string | null }
  /** Size and shape of the avatar; the fallback follows its radius. */
  className?: string
  fallbackClassName?: string
}

/** Up to two initials of the name, shown while the user has no image. */
function getInitials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
}

export function UserAvatar({ user, className, fallbackClassName }: UserAvatarProps) {
  return (
    <Avatar className={cn('size-8 rounded-lg after:rounded-[inherit]', className)}>
      {user.image && <AvatarImage src={user.image} alt={user.name} className="rounded-[inherit]" />}
      <AvatarFallback className={cn('rounded-[inherit]', fallbackClassName)}>{getInitials(user.name)}</AvatarFallback>
    </Avatar>
  )
}
