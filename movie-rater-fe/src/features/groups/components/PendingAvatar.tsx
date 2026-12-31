import { cn } from '@/lib/utils'
import { useI18n } from '@src/i18n/use-i18n'

/** An empty seat kept for somebody who has been invited. */
export function PendingAvatar({ username, className }: { username: string; className?: string }) {
  const { t } = useI18n()
  const label = t('groups.pendingAria', { name: username })

  return (
    <span
      title={label}
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-input text-base font-extrabold text-muted-foreground',
        className,
      )}
    >
      <span aria-hidden="true">{username.charAt(0).toUpperCase()}</span>
      <span className="sr-only">{label}</span>
    </span>
  )
}
