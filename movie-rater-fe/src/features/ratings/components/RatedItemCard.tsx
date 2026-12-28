import { Link } from 'react-router'
import type { RatedItemDto } from '@src/types/rating'
import { useI18n } from '@src/i18n/use-i18n'
import { MoviePoster } from '../../movies/components/MoviePoster'
import { WatchSessionEpisodeLabel } from '../../movies/components/WatchSessionEpisodeLabel'
import { MemberRating } from './MemberRating'

const TYPE_LABELS = {
  Movie: 'ratings.types.movie',
  TvEpisode: 'ratings.types.episode',
  TvSeries: 'ratings.types.series',
} as const

interface RatedItemCardProps {
  item: RatedItemDto
  currentUserId?: string
}

export function RatedItemCard({ item, currentUserId }: RatedItemCardProps) {
  const { t, formatDate, formatNumber } = useI18n()
  const href = item.watchSessionId ? `/watch-history/${item.watchSessionId}` : `/tv/${item.tmdbId}`
  // The user's own rating always comes first
  const ratings = [...item.ratings].sort(
    (a, b) => Number(b.userId === currentUserId) - Number(a.userId === currentUserId),
  )

  return (
    <article className="group relative grid grid-cols-[5.5rem_1fr] gap-x-5 gap-y-5 sm:grid-cols-[13rem_1fr] sm:grid-rows-[auto_1fr] sm:gap-x-7">
      <div className="overflow-hidden rounded-lg sm:row-span-2 sm:self-start">
        <MoviePoster
          src={item.posterUrl}
          alt=""
          className="transition-transform duration-300 motion-safe:group-hover:scale-104"
        />
      </div>

      <div className="min-w-0 text-base">
        <div className="flex items-start justify-between gap-4">
          <h2 className="min-w-0 text-2xl leading-tight font-bold tracking-tight break-words sm:text-3xl">
            <Link
              to={href}
              className="outline-none transition-colors group-hover:text-gold after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
            >
              {item.title}
            </Link>
          </h2>
          <span
            title={t('ratings.average')}
            className="shrink-0 text-4xl leading-none font-extrabold tracking-tight text-gold tabular-nums sm:text-5xl"
          >
            {formatNumber(item.averageRating, {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            })}
          </span>
        </div>
        <div className="mt-1 text-muted-foreground">
          <WatchSessionEpisodeLabel
            seriesTitle={item.seriesTitle}
            seasonNumber={item.seasonNumber}
            episodeNumber={item.episodeNumber}
          />
          <p>
            {t(TYPE_LABELS[item.mediaType])}, {item.groupName ?? t('tv.ratings.personal')}
          </p>
          <p>
            {formatDate(new Date(item.ratedAt), { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>

      <ul className="col-span-2 space-y-3 sm:col-span-1 sm:col-start-2">
        {ratings.map((rating) => (
          <li key={rating.id}>
            <MemberRating rating={rating} clampReview />
          </li>
        ))}
      </ul>
    </article>
  )
}
