import type { GenreStatDto } from '@src/types/dashboard'
import { useI18n } from '@src/i18n/use-i18n'
import { DashboardSection } from './DashboardSection'

/** Beyond this, one seat stands for several movies so that rows stay short. */
const MAX_SEATS = 30

export function MostWatchedGenres({ genres }: { genres: GenreStatDto[] }) {
  const { t, formatNumber } = useI18n()
  const moviesPerSeat = Math.ceil(Math.max(1, ...genres.map((g) => g.count)) / MAX_SEATS)

  if (genres.length === 0) {
    return (
      <DashboardSection title={t('dashboard.genres.mostWatched')}>
        <p className="text-base text-muted-foreground">{t('dashboard.genres.mostWatchedEmpty')}</p>
      </DashboardSection>
    )
  }

  return (
    <DashboardSection
      title={t('dashboard.genres.mostWatched')}
      hint={t('dashboard.genres.seatPerMovie', { count: moviesPerSeat })}
    >
      <ul className="space-y-3.5">
        {genres.map((genre) => (
          <li key={genre.genreName} className="flex items-center gap-4 text-base">
            <span className="w-28 shrink-0 font-semibold">{genre.genreName}</span>
            <span aria-hidden="true" className="flex min-w-0 flex-1 flex-wrap gap-0.75">
              {Array.from({ length: Math.ceil(genre.count / moviesPerSeat) }, (_, i) => (
                <Seat key={i} />
              ))}
            </span>
            <span className="shrink-0 font-bold tabular-nums">{formatNumber(genre.count)}</span>
          </li>
        ))}
      </ul>
    </DashboardSection>
  )
}

function Seat() {
  return (
    <svg viewBox="0 0 22 24" className="h-6 w-5.5">
      <path d="M4 14V5Q4 2 7 2H15Q18 2 18 5V14Z" fill="#c9202a" />
      <path d="M1 11Q1 9 3 9V15H19V9Q21 9 21 11V20H1Z" fill="#8a1119" />
    </svg>
  )
}
