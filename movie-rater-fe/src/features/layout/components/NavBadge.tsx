import { useI18n } from '@src/i18n/use-i18n'

/** How many invitations are waiting, next to the link to the groups. */
export function NavBadge({ count }: { count: number }) {
  const { t } = useI18n()
  if (count === 0) return null

  return (
    <span className="ml-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1.5 text-xs font-extrabold text-background tabular-nums">
      <span aria-hidden="true">{count}</span>
      <span className="sr-only">{t('nav.pendingInvitations', { count })}</span>
    </span>
  )
}
