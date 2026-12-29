import { useState } from 'react'
import { Eye, ListPlus } from 'lucide-react'
import { useUserMovieStore } from '@src/stores/user-movie-store'
import type { MovieSummaryDto } from '@src/types/movie'
import { useI18n } from '@src/i18n/use-i18n'
import { AddToListDialog } from '../../movie-lists/components/AddToListDialog'
import { UserMovieToggle } from '../../user-movie/components/UserMovieToggle'
import { CardAction } from './CardAction'
import { MediaCard } from './MediaCard'
import { WatchAndRateDialogs } from './WatchAndRateDialogs'

export function MovieCard({ movie }: { movie: MovieSummaryDto }) {
  const movieId = String(movie.tmdbId)
  const { t } = useI18n()
  const favoriteIds = useUserMovieStore((s) => s.favoriteIds)
  const watchlistIds = useUserMovieStore((s) => s.watchlistIds)
  const [watchOpen, setWatchOpen] = useState(false)
  const [addToListOpen, setAddToListOpen] = useState(false)

  return (
    <>
      <MediaCard
        href={`/movies/${movie.tmdbId}`}
        title={movie.title}
        posterUrl={movie.posterUrl}
        voteAverage={movie.voteAverage}
        subtitle={movie.releaseDate?.slice(0, 4)}
        actions={
          <>
            <UserMovieToggle
              movieId={movieId}
              isFavorite={movie.isFavorite || favoriteIds.has(movieId)}
              isInWatchlist={movie.isInWatchlist || watchlistIds.has(movieId)}
            />
            <CardAction
              icon={ListPlus}
              label={t('movies.card.addToList')}
              onClick={() => setAddToListOpen(true)}
            />
            <CardAction
              icon={Eye}
              label={t('movies.card.markAsWatched')}
              onClick={() => setWatchOpen(true)}
            />
          </>
        }
      />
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
    </>
  )
}
