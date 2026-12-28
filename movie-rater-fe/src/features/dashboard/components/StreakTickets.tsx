import { cn } from '@/lib/utils'
import { useI18n } from '@src/i18n/use-i18n'
import { DashboardSection } from './DashboardSection'

interface StreakTicketsProps {
  current: number
  longest: number
}

/** A strip of tickets as long as the longest streak, torn off up to the current one. */
export function StreakTickets({ current, longest }: StreakTicketsProps) {
  const { t } = useI18n()

  if (longest === 0) return null

  return (
    <DashboardSection
      title={
        current > 0
          ? t('dashboard.streak.current', { count: current })
          : t('dashboard.streak.none')
      }
      hint={t('dashboard.streak.longest', { count: longest })}
    >
      <ol aria-hidden="true" className="flex flex-wrap gap-y-1.5">
        {Array.from({ length: longest }, (_, i) => (
          <li
            key={i}
            className={cn(
              'flex h-15 w-16 items-center justify-center border-r-3 border-dotted border-background text-2xl font-extrabold tabular-nums sm:w-25',
              i < current ? 'bg-gold text-background' : 'bg-popover text-muted-foreground',
            )}
          >
            {i + 1}
          </li>
        ))}
      </ol>
    </DashboardSection>
  )
}
