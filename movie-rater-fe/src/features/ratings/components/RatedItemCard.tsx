import { Link } from 'react-router'
import { Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { MoviePoster } from '../../movies/components/MoviePoster'
import { WatchSessionEpisodeLabel } from '../../movies/components/WatchSessionEpisodeLabel'
import type { RatedItemDto } from '@src/types/rating'
import { useI18n } from '@src/i18n/use-i18n'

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
  const href = item.watchSessionId
    ? `/watch-history/${item.watchSessionId}`
    : `/tv/${item.tmdbId}`
  // The user's own rating always comes first
  const ratings = [...item.ratings].sort(
    (a, b) => Number(b.userId === currentUserId) - Number(a.userId === currentUserId),
  )

  return (
    <Link
      to={href}
      className="group flex gap-4 rounded-lg border border-border/50 bg-card p-3 transition-colors hover:bg-accent/50"
    >
      <div className="w-16 shrink-0 sm:w-20">
        <MoviePoster src={item.posterUrl} alt={item.title} />
      </div>

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-medium leading-tight line-clamp-2 transition-colors group-hover:text-gold">
              {item.title}
            </p>
            <WatchSessionEpisodeLabel
              seriesTitle={item.seriesTitle}
              seasonNumber={item.seasonNumber}
              episodeNumber={item.episodeNumber}
            />
          </div>
          <Badge
            variant="secondary"
            className="flex shrink-0 items-center gap-1 tabular-nums"
            title={t('ratings.average')}
          >
            <Star className="size-3 fill-gold text-gold" />
            {item.averageRating.toFixed(1)}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="outline" className="text-[10px]">
            {t(TYPE_LABELS[item.mediaType])}
          </Badge>
          <Badge variant="outline" className="max-w-40 text-[10px]">
            <span className="truncate">{item.groupName ?? t('tv.ratings.personal')}</span>
          </Badge>
          {formatDate(new Date(item.ratedAt), { year: 'numeric', month: 'short', day: 'numeric' })}
        </div>

        <ul className="space-y-1 text-sm">
          {ratings.map((rating) => (
            <li key={rating.id}>
              <span className="font-medium">
                {rating.userId === currentUserId ? t('common.you') : rating.username}
              </span>{' '}
              <span className="font-medium tabular-nums text-gold">
                {formatNumber(rating.ratingValue)}/10
              </span>
              {rating.review && (
                <p className="text-muted-foreground line-clamp-2 break-words">{rating.review}</p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </Link>
  )
}
