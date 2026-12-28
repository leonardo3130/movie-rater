import type { MediaType } from './watch-session'

export interface GenreStatDto {
  genreName: string
  count: number
  averageRating: number
}

export interface MovieStatDto {
  movieId: string
  mediaType: MediaType
  tmdbId: number
  title: string
  posterUrl: string | null
  averageRating: number
  watchedCount: number
  /** Set only for episodes, like the season and episode numbers */
  seriesTmdbId: number | null
  seasonNumber: number | null
  episodeNumber: number | null
}

export interface DisagreementStatDto extends MovieStatDto {
  lowestRating: number
  highestRating: number
}

export interface SeriesStatDto {
  tmdbId: number
  title: string
  posterUrl: string | null
  averageRating: number
}

export interface DashboardResponseDto {
  groupId: string,
  moviesWatched: number
  moviesThisMonth: number
  moviesThisYear: number
  averageRating: number
  favoriteGenres: GenreStatDto[]
  mostWatchedGenres: GenreStatDto[]
  highestRatedMovie: MovieStatDto | null
  lowestRatedMovie: MovieStatDto | null
  highestRatedSeries: SeriesStatDto | null
  biggestDisagreement: DisagreementStatDto | null
  averageDisagreement: number
  rewatchCount: number
  currentStreak: number
  longestStreak: number
}
