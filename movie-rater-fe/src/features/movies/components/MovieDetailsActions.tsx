import { useState } from 'react'
import { ExternalLink, ListPlus, Play } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { useI18n } from '@src/i18n/use-i18n'
import { useUserMovieStore } from '@src/stores/user-movie-store'
import type { MovieDetailsResponse } from '@src/types/movie'
import { AddToListDialog } from '../../movie-lists/components/AddToListDialog'
import { HeroToggles } from '../../user-movie/components/HeroToggles'
import { WatchAndRateDialogs } from './WatchAndRateDialogs'

const linkClassName = buttonVariants({ variant: 'glass', size: 'lg' })

export function MovieDetailsActions({ movie }: { movie: MovieDetailsResponse }) {
  const { t } = useI18n()
  const movieId = String(movie.tmdbId)
  const favoriteIds = useUserMovieStore((s) => s.favoriteIds)
  const watchlistIds = useUserMovieStore((s) => s.watchlistIds)
  const isFavorite = movie.isFavorite || favoriteIds.has(movieId)
  const isInWatchlist = movie.isInWatchlist || watchlistIds.has(movieId)
  const [watchOpen, setWatchOpen] = useState(false)
  const [addToListOpen, setAddToListOpen] = useState(false)

  const trailer = movie.videos.find(
    (v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser') && v.official,
  )

  return (
    <div className="flex flex-wrap gap-2 max-sm:*:h-10 max-sm:*:px-3 max-sm:*:text-sm sm:gap-3">
      <Button size="lg" onClick={() => setWatchOpen(true)}>
        {t('movies.details.markAsWatched')}
      </Button>
      <HeroToggles movieId={movieId} isFavorite={isFavorite} isInWatchlist={isInWatchlist} />
      <Button size="lg" variant="glass" onClick={() => setAddToListOpen(true)}>
        <ListPlus className="size-5" />
        {t('movies.details.addToList')}
      </Button>
      {trailer && (
        <a
          href={`https://www.youtube.com/watch?v=${trailer.key}`}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClassName}
        >
          <Play className="size-5" />
          {t('movies.details.trailer')}
        </a>
      )}
      {movie.homepage && (
        <a
          href={movie.homepage}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClassName}
        >
          <ExternalLink className="size-5" />
          {t('movies.details.homepage')}
        </a>
      )}

      <WatchAndRateDialogs
        open={watchOpen}
        onOpenChange={setWatchOpen}
        mediaId={movie.id}
        title={movie.title}
        posterUrl={movie.posterUrl}
      />
      <AddToListDialog
        open={addToListOpen}
        onOpenChange={setAddToListOpen}
        movieId={movie.id}
        tmdbId={movie.tmdbId}
        movieTitle={movie.title}
        moviePosterUrl={movie.posterUrl}
      />
    </div>
  )
}
