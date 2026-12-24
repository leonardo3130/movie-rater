export interface RatingResponseDto {
  id: string
  userId: string
  username: string
  ratingValue: number
  review: string | null
  createdAt: string
  updatedAt: string
}

export interface SessionRatingsResponseDto {
  watchSessionId: string
  ratings: RatingResponseDto[]
}

export interface CreateRatingRequestDto {
  ratingValue: number
  review?: string | null
}

export interface UpdateRatingRequestDto {
  ratingValue: number
  review?: string | null
}

export interface SeriesRatingsResponseDto {
  seriesTmdbId: number
  averageRating: number | null
  myRating: RatingResponseDto | null
  ratings: RatingResponseDto[]
}

export interface UpsertSeriesRatingRequestDto {
  ratingValue: number
  review?: string | null
}

export type RatedMediaType = 'Movie' | 'TvEpisode' | 'TvSeries'
export type RatedItemSort = 'Recent' | 'Highest' | 'Lowest'

export interface RatedItemsQueryDto {
  mediaType?: RatedMediaType
  groupId?: string
  sort: RatedItemSort
  page: number
  pageSize: number
}

export interface RatedItemDto {
  mediaType: RatedMediaType
  /** Null for series, which are rated without a session */
  watchSessionId: string | null
  mediaId: string
  tmdbId: number
  title: string
  posterUrl: string | null
  seriesTitle: string | null
  seasonNumber: number | null
  episodeNumber: number | null
  ratedAt: string
  averageRating: number
  ratings: RatingResponseDto[]
}

export interface RatedItemsResponseDto {
  items: RatedItemDto[]
  totalCount: number
  page: number
  pageSize: number
}
