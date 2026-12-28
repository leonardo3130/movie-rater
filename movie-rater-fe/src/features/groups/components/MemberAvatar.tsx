import { cn } from '@/lib/utils'
import { useMemberColor } from '../hooks/use-member-color'

interface MemberAvatarProps {
  userId: string
  username: string
  className?: string
}

export function MemberAvatar({ userId, username, className }: MemberAvatarProps) {
  const color = useMemberColor(userId)

  return (
    <span
      title={username}
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-lg text-base font-extrabold text-background',
        color,
        className,
      )}
    >
      <span aria-hidden="true">{username.charAt(0).toUpperCase()}</span>
      <span className="sr-only">{username}</span>
    </span>
  )
}
