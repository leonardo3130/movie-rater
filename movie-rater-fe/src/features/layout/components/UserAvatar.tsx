export function UserAvatar({ username }: { username?: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-md bg-gold text-sm font-extrabold text-background"
    >
      {username?.charAt(0).toUpperCase() ?? '?'}
    </span>
  )
}
