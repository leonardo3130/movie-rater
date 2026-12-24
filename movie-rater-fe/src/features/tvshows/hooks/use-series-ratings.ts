import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  deleteSeriesRating,
  getSeriesRatings,
  upsertSeriesRating,
} from '../../../api/endpoints/ratings'
import type { UpsertSeriesRatingRequestDto } from '@src/types/rating'
import { t } from '@src/stores/locale-store'
import { getApiErrorMessage } from '@src/api/errors'

const seriesRatingsKey = (seriesTmdbId: number) => ['tv', 'ratings', seriesTmdbId]

export function useSeriesRatings(seriesTmdbId: number) {
  return useQuery({
    queryKey: seriesRatingsKey(seriesTmdbId),
    queryFn: () => getSeriesRatings(seriesTmdbId),
  })
}

export function useUpsertSeriesRating(seriesTmdbId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: UpsertSeriesRatingRequestDto) => upsertSeriesRating(seriesTmdbId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: seriesRatingsKey(seriesTmdbId) })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['ratings'] })
      toast.success(t('tv.ratings.saved'))
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, t('tv.ratings.saveFailed')))
    },
  })
}

export function useDeleteSeriesRating(seriesTmdbId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (groupId: string | null) => deleteSeriesRating(seriesTmdbId, groupId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: seriesRatingsKey(seriesTmdbId) })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['ratings'] })
      toast.success(t('tv.ratings.removed'))
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, t('tv.ratings.removeFailed')))
    },
  })
}
