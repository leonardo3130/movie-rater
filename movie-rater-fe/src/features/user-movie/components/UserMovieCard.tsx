import { MediaCard } from '../../movies/components/MediaCard'
import { UserMovieToggle } from './UserMovieToggle'
import { WatchSessionEpisodeLabel } from '../../movies/components/WatchSessionEpisodeLabel'
import type { UserMovieWithMovie } from '@src/types/user-movie'

interface UserMovieCardProps {
  item: UserMovieWithMovie
  isFavorite: boolean
  isInWatchlist: boolean
}

function mediaHref(item: UserMovieWithMovie): string {
  switch (item.mediaType) {
    case 'TvSeries':
      return `/tv/${item.tmdbId}`
    case 'TvSeason':
      return item.seriesTmdbId != null && item.seasonNumber != null
        ? `/tv/${item.seriesTmdbId}/season/${item.seasonNumber}`
        : '/tv'
    case 'TvEpisode':
      return item.seriesTmdbId != null && item.seasonNumber != null && item.episodeNumber != null
        ? `/tv/${item.seriesTmdbId}/season/${item.seasonNumber}/episode/${item.episodeNumber}`
        : '/tv'
    default:
      return `/movies/${item.tmdbId}`
  }
}

export function UserMovieCard({
  item,
  isFavorite,
  isInWatchlist,
}: UserMovieCardProps) {
  const year = item.releaseDate ? item.releaseDate.slice(0, 4) : null

  return (
    <MediaCard
      href={mediaHref(item)}
      title={item.title}
      posterUrl={item.posterUrl}
      voteAverage={item.voteAverage}
      subtitle={
        item.mediaType === 'TvEpisode' ? (
          <WatchSessionEpisodeLabel
            seriesTitle={item.seriesTitle}
            seasonNumber={item.seasonNumber}
            episodeNumber={item.episodeNumber}
          />
        ) : (
          year
        )
      }
      actions={
        <UserMovieToggle
          movieId={item.id}
          isFavorite={isFavorite}
          isInWatchlist={isInWatchlist}
        />
      }
    />
  )
}
