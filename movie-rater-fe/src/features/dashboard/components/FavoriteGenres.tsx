import type { GenreStatDto } from '@src/types/dashboard'
import { useI18n } from '@src/i18n/use-i18n'
import { PopcornRating } from '../../movies/components/PopcornRating'
import { DashboardSection } from './DashboardSection'

export function FavoriteGenres({ genres }: { genres: GenreStatDto[] }) {
  const { t, formatNumber } = useI18n()

  if (genres.length === 0) {
    return (
      <DashboardSection title={t('dashboard.genres.favorite')}>
        <p className="text-base text-muted-foreground">{t('dashboard.genres.favoriteEmpty')}</p>
      </DashboardSection>
    )
  }

  return (
    <DashboardSection
      title={t('dashboard.genres.favorite')}
      hint={t('dashboard.genres.favoriteHint')}
    >
      <ul className="space-y-3">
        {genres.map((genre) => (
          <li key={genre.genreName} className="flex items-center gap-4 text-base">
            <span className="w-28 shrink-0 font-semibold">{genre.genreName}</span>
            <PopcornRating value={genre.averageRating} className="w-full max-w-70 min-w-0" />
            <span aria-hidden="true" className="shrink-0 font-bold text-gold tabular-nums">
              {formatNumber(genre.averageRating, {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}
            </span>
          </li>
        ))}
      </ul>
    </DashboardSection>
  )
}
