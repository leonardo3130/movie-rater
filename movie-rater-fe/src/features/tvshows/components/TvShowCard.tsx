import { useUserMovieStore } from '@src/stores/user-movie-store'
import type { TvShowSummaryDto } from '@src/types/tv'
import { MediaCard } from '../../movies/components/MediaCard'
import { UserMovieToggle } from '../../user-movie/components/UserMovieToggle'

export function TvShowCard({ show }: { show: TvShowSummaryDto }) {
  const favoriteIds = useUserMovieStore((s) => s.favoriteIds)
  const watchlistIds = useUserMovieStore((s) => s.watchlistIds)

  return (
    <MediaCard
      href={`/tv/${show.tmdbId}`}
      title={show.title}
      posterUrl={show.posterUrl}
      voteAverage={show.voteAverage}
      subtitle={show.firstAirDate?.slice(0, 4)}
      actions={
        <UserMovieToggle
          movieId={show.id}
          isFavorite={show.isFavorite || favoriteIds.has(show.id)}
          isInWatchlist={show.isInWatchlist || watchlistIds.has(show.id)}
        />
      }
    />
  )
}
