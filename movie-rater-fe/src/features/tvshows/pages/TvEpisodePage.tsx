import { useParams, Link } from 'react-router'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Calendar, Clock, Star, Eye, Heart, Bookmark } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { CreateWatchSessionDialog } from '../../movies/components/CreateWatchSessionDialog'
import { RateMovieDialog } from '../../movies/components/RateMovieDialog'
import { useToggleFavorite } from '../../user-movie/hooks/use-toggle-favorite'
import { useToggleWatchlist } from '../../user-movie/hooks/use-toggle-watchlist'
import { useUserMovieStore } from '../../../stores/user-movie-store'
import { useTvEpisode } from '../hooks/use-tv'
import { cn } from '@/lib/utils'
import { useI18n } from '@src/i18n/use-i18n'

export function TvEpisodePage() {
  const { tmdbId, seasonNumber, episodeNumber } = useParams<{
    tmdbId: string
    seasonNumber: string
    episodeNumber: string
  }>()
  const { t, formatDate } = useI18n()
  const tmdbIdNumber = tmdbId ? Number(tmdbId) : null
  const seasonNumberValue = seasonNumber ? Number(seasonNumber) : null
  const episodeNumberValue = episodeNumber ? Number(episodeNumber) : null
  const { data: episode, isLoading, isError } = useTvEpisode(
    tmdbIdNumber,
    seasonNumberValue,
    episodeNumberValue,
  )
  const toggleFavorite = useToggleFavorite()
  const toggleWatchlist = useToggleWatchlist()
  const favoriteIds = useUserMovieStore((s) => s.favoriteIds)
  const watchlistIds = useUserMovieStore((s) => s.watchlistIds)
  const [wsDialogOpen, setWsDialogOpen] = useState(false)
  const [rateDialogOpen, setRateDialogOpen] = useState(false)
  const [rateSessionId, setRateSessionId] = useState<string | null>(null)

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-56 w-full rounded-lg" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    )
  }

  if (isError || !episode) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-muted-foreground">{t('tv.episode.notFound')}</p>
      </div>
    )
  }

  const isFavorite = episode.isFavorite || favoriteIds.has(episode.id)
  const isInWatchlist = episode.isInWatchlist || watchlistIds.has(episode.id)

  return (
    <div>
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <Link
            to={`/tv/${episode.seriesTmdbId}`}
            className="flex items-center gap-1 hover:text-foreground transition-colors"
          >
            <ArrowLeft className="size-4" />
            {episode.seriesTitle ?? t('tv.episode.seriesFallback')}
          </Link>
          <span>/</span>
          <Link
            to={`/tv/${episode.seriesTmdbId}/season/${episode.seasonNumber}`}
            className="hover:text-foreground transition-colors"
          >
            {episode.seasonNumber === 0
              ? t('tv.episode.specials')
              : t('tv.episode.season', { number: episode.seasonNumber })}
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-hidden rounded-xl border border-border/50"
        >
          {episode.stillUrl ? (
            <div className="relative aspect-video">
              <img
                src={episode.stillUrl}
                alt={episode.name}
                className="size-full object-cover"
              />
            </div>
          ) : (
            <div className="aspect-video bg-muted" />
          )}

          <div className="p-6 space-y-4">
            <div>
              <Badge variant="secondary" className="mb-2">
                S{episode.seasonNumber}E{episode.episodeNumber}
              </Badge>
              <h1 className="font-heading text-2xl font-bold break-words">{episode.name}</h1>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
                {episode.airDate && (
                  <span className="flex items-center gap-1">
                    <Calendar className="size-3" />
                    {formatDate(new Date(episode.airDate), {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                )}
                {episode.runtime != null && (
                  <span className="flex items-center gap-1">
                    <Clock className="size-3" />
                    {t('movies.details.runtimeMinutes', { minutes: episode.runtime })}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Star className="size-3 fill-yellow-500 text-yellow-500" />
                  {episode.voteAverage.toFixed(1)}
                </span>
              </div>
            </div>

{episode.overview && (
                <>
                  <Separator />
                  <div>
                    <h2 className="font-heading text-sm font-medium text-muted-foreground mb-1">
                      {t('movies.details.overview')}
                    </h2>
                    <p className="text-sm leading-relaxed break-words">{episode.overview}</p>
                  </div>
                </>
              )}

            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                onClick={() => setWsDialogOpen(true)}
              >
                <Eye className="size-4" />
                {t('movies.details.markAsWatched')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => toggleFavorite.mutate({ movieId: episode.id, value: !isFavorite })}
              >
                <Heart className={cn('size-4', isFavorite && 'fill-current text-red-500')} />
                {isFavorite ? t('movies.details.removeFromFavorites') : t('movies.details.addToFavorites')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => toggleWatchlist.mutate({ movieId: episode.id, value: !isInWatchlist })}
              >
                <Bookmark className={cn('size-4', isInWatchlist && 'fill-current text-yellow-400')} />
                {isInWatchlist ? t('movies.details.removeFromWatchlist') : t('movies.details.addToWatchlist')}
              </Button>
            </div>
          </div>
        </motion.div>

        <CreateWatchSessionDialog
          open={wsDialogOpen}
          onOpenChange={setWsDialogOpen}
          mediaId={episode.id}
          title={episode.name}
          posterUrl={episode.stillUrl}
          onSuccess={(sessionId) => {
            setRateSessionId(sessionId)
            setRateDialogOpen(true)
          }}
        />
        {rateSessionId && (
          <RateMovieDialog
            open={rateDialogOpen}
            onOpenChange={setRateDialogOpen}
            watchSessionId={rateSessionId}
            title={episode.name}
            posterUrl={episode.stillUrl}
            existingRating={null}
          />
        )}
      </div>
    </div>
  )
}