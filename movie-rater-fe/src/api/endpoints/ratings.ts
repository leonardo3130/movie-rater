import client from '../client'
import type {
  RatingResponseDto,
  SessionRatingsResponseDto,
  CreateRatingRequestDto,
  UpdateRatingRequestDto,
  SeriesRatingsResponseDto,
  UpsertSeriesRatingRequestDto,
  RatedItemsQueryDto,
  RatedItemsResponseDto,
} from '@src/types/rating'

export function createRating(watchSessionId: string, data: CreateRatingRequestDto) {
  return client
    .post<RatingResponseDto>(`/api/watch-sessions/${watchSessionId}/ratings`, data)
    .then((r) => r.data)
}

export function updateRating(watchSessionId: string, data: UpdateRatingRequestDto) {
  return client
    .put<RatingResponseDto>(`/api/watch-sessions/${watchSessionId}/ratings`, data)
    .then((r) => r.data)
}

export function getSessionRatings(watchSessionId: string) {
  return client
    .get<SessionRatingsResponseDto>(`/api/watch-sessions/${watchSessionId}/ratings`)
    .then((r) => r.data)
}

export function getSeriesRatings(seriesTmdbId: number) {
  return client
    .get<SeriesRatingsResponseDto>(`/api/tv/${seriesTmdbId}/ratings`)
    .then((r) => r.data)
}

export function upsertSeriesRating(seriesTmdbId: number, data: UpsertSeriesRatingRequestDto) {
  return client
    .put<RatingResponseDto>(`/api/tv/${seriesTmdbId}/ratings`, data)
    .then((r) => r.data)
}

export function deleteSeriesRating(seriesTmdbId: number, groupId: string | null) {
  return client
    .delete<void>(`/api/tv/${seriesTmdbId}/ratings`, { params: { groupId } })
    .then((r) => r.data)
}

export function getRatedItems(params: RatedItemsQueryDto) {
  return client.get<RatedItemsResponseDto>('/api/ratings', { params }).then((r) => r.data)
}
